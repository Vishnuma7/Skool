// Step 3 (cont.): open "Stocky – Error Alerts": click the "+ Add first step" box -> search "Error Trigger" -> add -> save.
import {connect} from './cdp';
import {N8N} from './v10_lib';
import {clean, shot} from './v05_lib';
const ID = 'PpAmxlSwA9RRwQ2w';
(async () => {
  const b = await connect();
  for (const p of b.contexts()[0].pages()) if (p.url().includes(ID)) await p.close();
  const n = await b.contexts()[0].newPage();
  await n.goto(`${N8N}/workflow/${ID}`); await n.waitForTimeout(5000); await clean(n);
  const box = await n.evaluate(() => {
    const t = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && /Add first step/.test(e.textContent || '')).pop() as HTMLElement;
    let a: HTMLElement | null = t; for (let i = 0; i < 4 && a; i++) { if (a.querySelector('button, svg')) break; a = a.parentElement; }
    const btn = (a?.querySelector('button') || a) as HTMLElement; const r = btn.getBoundingClientRect();
    return {x: r.x + r.width / 2, y: r.y + r.height / 2, tag: btn.tagName, tid: btn.getAttribute('data-test-id')};
  });
  console.log('box', box);
  await shot(n, 's3_new_wf', {add: `js:[...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /Add first step/.test(e.textContent)).pop().parentElement`});
  await n.mouse.click(box.x, box.y); await n.waitForTimeout(1800);
  console.log('creator open:', await n.locator('[data-test-id="node-creator"], [data-test-id="node-creator-search-bar"] input, input[placeholder*="Search"]').count());
  await n.keyboard.type('Error Trigger', {delay: 40}); await n.waitForTimeout(1800); await clean(n);
  await shot(n, 's3_search_error', {item: `js:[...document.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim() === 'Error Trigger').pop()`});
  await n.getByText('Error Trigger', {exact: true}).last().click(); await n.waitForTimeout(2500);
  await n.keyboard.press('Escape'); await n.waitForTimeout(1200); await clean(n);
  await shot(n, 's3_error_trigger', {node: '[data-test-id=canvas-node]'});
  await n.keyboard.press('Control+S'); await n.waitForTimeout(3000);
  await n.close(); process.exit(0);
})();
