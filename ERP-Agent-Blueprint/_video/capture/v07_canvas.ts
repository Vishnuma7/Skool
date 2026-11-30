// Canvas states for each build step (+ node-creator searches) for Video 07.
import {open, setWf, gotoWf, shot, peek, node, byText} from './v07_util';
import {NODES} from './v07_build';
import {Page} from 'playwright-core';
const nodeRects = (names: string[]) => Object.fromEntries(names.map((n) => [n, node(n)]));
/** open the node creator from the "+" handle of `from` (or the canvas + button) and type a search */
const search = async (p: Page, from: string | null, q: string, wait: string) => {
  if (from) {
    await p.locator(node(from)).first().hover(); await p.waitForTimeout(600);
    const plus = p.locator(`[data-test-id=canvas-handle-plus-wrapper]`).last();
    if (await plus.count()) await plus.click({force: true}); else await p.locator('[data-test-id=node-creator-plus-button]').first().click();
  } else await p.locator('[data-test-id=node-creator-plus-button]').first().click();
  await p.waitForTimeout(2000);
  const inp = p.locator('[data-test-id=node-creator] input').first(); await inp.waitFor({timeout: 30000});
  await inp.type(q, {delay: 70});
  for (let i = 0; i < 10; i++) { await p.waitForTimeout(1500); if (await p.locator('[data-test-id=node-creator]').getByText(wait, {exact: false}).count()) break; }
  await p.waitForTimeout(800);
};
const STEPS: {upto: string; shot: string; search?: [string, string]}[] = [
  {upto: 'Every Morning 8am', shot: 'c01_trigger', search: ['Odoo', 'Odoo']},
  {upto: 'Get Stock from Odoo', shot: 'c02_odoo', search: ['Filter', 'Filter']},
  {upto: 'Below Reorder Point', shot: 'c03_filter', search: ['Edit Fields', 'Edit Fields']},
  {upto: 'Calculate Order', shot: 'c04_calc', search: ['Google Sheets', 'Google Sheets']},
  {upto: 'Find Supplier', shot: 'c05_sheets', search: ['AI Agent', 'AI Agent']},
  {upto: 'Anthropic Chat Model', shot: 'c06_agent', search: ['If', 'If']},
  {upto: 'Over $2,000?', shot: 'c07_if', search: ['Gmail', 'Gmail']},
  {upto: 'Ask Mr. Harrison', shot: 'c08_harrison'},
  {upto: 'Ask Sarah', shot: 'c09_sarah'},
  {upto: 'Approved?', shot: 'c10_approved'},
  {upto: 'Create Draft RFQ', shot: 'c11_rfq'},
  {upto: 'Add Product Line', shot: 'c12_line'},
  {upto: 'Confirm to Sarah', shot: 'c13_full'},
];
(async () => {
  const only = process.argv.slice(2);
  const {p} = await open();
  for (const s of STEPS) {
    if (only.length && !only.includes(s.shot)) continue;
    await setWf(p, s.upto, false);
    await gotoWf(p);
    const idx = NODES.findIndex((n) => n.name === s.upto);
    const names = NODES.slice(0, idx + 1).map((n) => n.name);
    await shot(p, s.shot, nodeRects(names));
    await peek(p, s.shot);
    if (s.search) {
      const last = s.upto === 'Anthropic Chat Model' ? 'Stocky Writes Request' : s.upto;
      await search(p, last, s.search[0], s.search[1]);
      await shot(p, `${s.shot}_search`, {item: byText(s.search[1], '[data-test-id=node-creator] *'), search: '[data-test-id=node-creator] input'});
      await peek(p, `${s.shot}_search`);
      await p.keyboard.press('Escape'); await p.waitForTimeout(800);
    }
  }
  process.exit(0);
})();
