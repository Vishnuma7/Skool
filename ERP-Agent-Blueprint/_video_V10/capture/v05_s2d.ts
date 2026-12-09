// Video 5 Â· S2 part C: Trigger manually â†’ node, the "+" panel and searches, No Operation connected, run, executions.
import {node} from './snap';
import {clean, open, shot, sleep} from './v05_lib';
const T = (id: string) => `[data-test-id="${id}"]`;
const item = (t: string) => `js:[...document.querySelectorAll('[data-test-id="node-creator-item-name"]')].find(e => e.textContent.trim() === ${JSON.stringify(t)})?.closest('[data-test-id="item-iterator-item"]')`;
const names = (p: any) => p.evaluate(`[...document.querySelectorAll('[data-test-id="node-creator-item-name"]')].map(e => e.textContent.trim()).slice(0, 12).join(' | ')`);
(async () => {
  const p = await open();
  const trig = 'When clicking ‘Execute workflow’';
  const TRIG = node(trig);
  for (const [q, nm] of [['odoo', 's2_search_odoo'], ['gmail', 's2_search_gmail'], ['google sheets', 's2_search_sheets']] as const) {
    const s = p.locator('input[data-test-id="node-creator-search-bar"], [data-test-id="node-creator-search-bar"] input').first();
    await s.fill(''); await s.type(q, {delay: 50}); await sleep(p, 1500); await clean(p);
    console.log(q, '->', await names(p));
    await shot(p, nm, {search: T('node-creator-search-bar'), first: `js:document.querySelector('[data-test-id="item-iterator-item"]')`});
  }
  // 3. add "No Operation, do nothing"
  const s = p.locator('input[data-test-id="node-creator-search-bar"], [data-test-id="node-creator-search-bar"] input').first();
  await s.fill(''); await s.type('No Operation', {delay: 40}); await sleep(p, 1500);
  await p.keyboard.press('Enter'); await sleep(p, 2500); await p.keyboard.press('Escape'); await sleep(p, 1000); await clean(p);
  const all = await p.evaluate(`[...document.querySelectorAll('[data-test-id=canvas-node]')].map(n => n.getAttribute('data-node-name'))`) as string[];
  console.log('nodes now:', all.join('|'));
  const NOOP = node(all.find((n) => n !== trig) ?? '');
  await shot(p, 's2_connected', {trigger: TRIG, noop: NOOP, edge: `js:document.querySelector('[data-test-id="edge"], .vue-flow__edge')`, exec: T('execute-workflow-button')});
  // 4. Execute
  await p.click(T('execute-workflow-button')); await sleep(p, 5000); await clean(p);
  await shot(p, 's2_ran', {trigger: TRIG, noop: NOOP, edge: `js:document.querySelector('[data-test-id="edge"], .vue-flow__edge')`, exec: T('execute-workflow-button'), items: `js:[...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /^1 item$/.test(e.textContent.trim()))[0]`});
  process.exit(0);
})();
