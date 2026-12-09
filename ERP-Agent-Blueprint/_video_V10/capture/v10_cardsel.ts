import {connect} from './cdp';
(async () => {
  const b = await connect(); const n = await b.contexts()[0].newPage();
  await n.goto('https://brightleaf.app.n8n.cloud/home/workflows'); await n.waitForTimeout(6000);
  const el = n.getByText('Stocky – Monday Report', {exact: true}).first();
  console.log(await el.evaluate((e) => { const out: string[] = []; let a: Element | null = e; for (let i = 0; i < 8 && a; i++) { out.push(a.tagName + '.' + (a.getAttribute('class') || '').split(' ')[0] + ' [' + (a.getAttribute('data-test-id') || '') + ']'); a = a.parentElement; } return out.join('\n'); }));
  await n.close(); process.exit(0);
})();
