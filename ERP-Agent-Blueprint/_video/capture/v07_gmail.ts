// Gmail send-and-wait NDV without pinned data: top fields, then Approval Options expanded + Limit Wait Time.
import {open, setWf, gotoWf, openNode, shot, peek, closeNdv} from './v07_util';
(async () => {
  const which = process.argv[2] ?? 'Ask Mr. Harrison';
  const tag = which === 'Ask Sarah' ? 's5_sarah' : which === 'Confirm to Sarah' ? 's6_confirm' : 's5_gmail';
  const {p} = await open();
  await setWf(p, which === 'Confirm to Sarah' ? undefined : which, false);
  await gotoWf(p);
  await openNode(p, which);
  await shot(p, `${tag}_top`, {title: '[data-test-id=node-title-container]', params: '[data-test-id=node-parameters]'});
  await peek(p, `${tag}_top`);
  if (which !== 'Confirm to Sarah') {
    const v = p.locator('[data-test-id=ndv]').getByText('Values', {exact: true}).first();
    if (await v.count()) { await v.click(); await p.waitForTimeout(1200); }
    // scroll the parameter pane to the bottom
    await p.evaluate(`(() => { const el = [...document.querySelectorAll('[data-test-id=ndv] *')].filter(e => e.scrollHeight > e.clientHeight + 20 && getComputedStyle(e).overflowY !== 'visible' && e.getBoundingClientRect().x > 700 && e.getBoundingClientRect().x < 1300).sort((a,b)=>b.scrollHeight-a.scrollHeight)[0]; if (el) el.scrollTop = el.scrollHeight; })()`);
    await p.waitForTimeout(1000);
    await shot(p, `${tag}_approval`, {params: '[data-test-id=node-parameters]'});
    await peek(p, `${tag}_approval`);
  }
  await closeNdv(p);
  process.exit(0);
})();
