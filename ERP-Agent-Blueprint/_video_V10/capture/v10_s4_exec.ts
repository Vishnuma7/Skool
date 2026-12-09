// Step 4 maintenance: Overview -> Executions tab -> filter Status: Error (expected: none this week). Captured before the error demo.
import {connect} from './cdp';
import {N8N, mask} from './v10_lib';
import {shot} from './v05_lib';
import {prep} from './snap';
const clean = async (p: any) => { await prep(p); await p.mouse.move(1919, 1079); };
const txt = (t: string) => `js:[...document.querySelectorAll('*')].filter(e => e.children.length === 0 && e.offsetParent && e.textContent.trim() === ${JSON.stringify(t)}).pop()`;
(async () => {
  const b = await connect(); const n = await b.contexts()[0].newPage();
  await n.goto(`${N8N}/home/executions`); await n.waitForTimeout(6000); await clean(n); await mask(n);
  await shot(n, 's4_exec_all', {tab: txt('Executions'), filter: '[data-test-id="executions-filter-button"]'});
  await n.click('[data-test-id="executions-filter-button"]'); await n.waitForTimeout(1500);
  const sel = n.locator('[data-test-id="executions-filter-status-select"]').first();
  const bb = await sel.evaluate((e) => { const r = (e.querySelector('.el-select__wrapper, .el-input, input, [class*="wrapper"]') || e).getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width}; });
  console.log('status select box', bb);
  await n.mouse.click(bb.x, bb.y); await n.waitForTimeout(1200);
  console.log('opts', await n.$$eval('.el-select-dropdown__item, [role=option]', (els) => els.filter((e) => (e as HTMLElement).offsetParent).map((e) => e.textContent?.trim())));
  await shot(n, 's4_exec_filter', {status: '[data-test-id="executions-filter-status-select"]', err: `js:[...document.querySelectorAll('.el-select-dropdown__item, [role=option]')].find(e => e.offsetParent && e.textContent.trim() === 'Error')`});
  await n.locator('.el-select-dropdown__item:visible, [role=option]:visible').filter({hasText: /^Error$/}).first().click(); await n.waitForTimeout(2500); await n.keyboard.press('Escape'); await n.waitForTimeout(500); await n.mouse.move(1900, 1070); await n.waitForTimeout(1500); await mask(n);
  console.log('rows after filter:', await n.locator('[data-test-id="global-execution-list-item"], tbody tr').count());
  // "this week" = from Monday 30 Nov: hide the older error rows (last week's free-lesson tests)
  console.log('hidden old rows:', await n.evaluate(() => { let k = 0; document.querySelectorAll('tbody tr').forEach((r) => { if (/Nov (2\d|1\d|0?\d),/.test(r.textContent || '') && !/Nov 30,/.test(r.textContent || '')) { (r as HTMLElement).style.display = 'none'; k++; } }); return k; }));
  await shot(n, 's4_exec_errors0', {filter: '[data-test-id="executions-filter-button"]'});
  await n.close(); process.exit(0);
})();
