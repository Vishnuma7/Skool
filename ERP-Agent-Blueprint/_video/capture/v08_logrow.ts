// Click the n-th log row named <name> in the logs overview, show Input or Output in details, shoot.
// usage: npx tsx capture/v08_logrow.ts <shot> <name> <nth> <input|output>
import {open, shot} from './v08_util';
import {prep} from './snap';
(async () => {
  const [name, row, nth, mode] = process.argv.slice(2);
  const {p} = await open(); await prep(p);
  await p.evaluate(() => document.querySelectorAll('[data-test-id=logs-overview-body] *').forEach((e) => { (e as HTMLElement).scrollTop = 0; }));
  const items = p.locator('[data-test-id=logs-overview-body]').getByText(row, {exact: true});
  await items.nth(Number(nth)).click(); await p.waitForTimeout(1500);
  { const hb = await p.evaluate((m) => { const e = [...document.querySelectorAll('[data-test-id=log-details] button, [data-test-id=log-details] [role=radio], [data-test-id=log-details] label, [data-test-id=log-details] span')].find((x) => x.textContent?.trim() === m); if (!e) return null; const r = e.getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + r.height / 2}; }, mode === 'input' ? 'Input' : 'Output'); const on = await p.evaluate(() => /INPUT/.test((document.querySelector('[data-test-id=log-details]') as HTMLElement)?.innerText || '')); console.log('btn', hb, 'inputShown', on); if (hb && !on) await p.mouse.click(hb.x, hb.y); } await p.waitForTimeout(1200);
  await p.locator('[data-test-id=log-details]').getByText('JSON', {exact: true}).first().click({timeout: 2500}).catch(() => {}); await p.waitForTimeout(1000);
  await p.mouse.move(1500, 120);
  await shot(p, name, {overview: '[data-test-id=logs-overview]', details: '[data-test-id=log-details]', row: `js:[...document.querySelectorAll('[data-test-id=logs-overview-body] *')].filter(e => e.children.length === 0 && e.textContent.trim() === ${JSON.stringify(row)})[${nth}]`}, true);
  process.exit(0);
})();
