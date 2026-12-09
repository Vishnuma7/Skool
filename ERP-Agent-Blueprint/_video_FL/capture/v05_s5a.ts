// Video 5 · S5 part A: open "V05 Hello World", add the AI Agent node, open its settings, switch the prompt source.
import {node} from './snap';
import {clean, N8N, open, shot, sleep} from './v05_lib';
export const WF = `${N8N}/workflow/6NfBNlkIplvhEgsT`;
export const TID = (id: string) => `[data-test-id="${id}"]`;
export const SB = 'input[data-test-id="node-creator-search-bar"], [data-test-id="node-creator-search-bar"] input';
export const TRIG = node('When clicking ‘Execute workflow’');
export const visIds = (p: any, where = 'body') => p.evaluate(`[...new Set([...document.querySelectorAll('${where} [data-test-id]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.getAttribute('data-test-id')))].join(' ;; ')`);
if (require.main === module) (async () => {
  const p = await open();
  await p.goto(WF); await p.waitForSelector(TRIG, {timeout: 30000}); await sleep(p, 2500); await clean(p);
  await shot(p, 's5_start', {trigger: TRIG});
  await p.hover(TRIG); await sleep(p, 600);
  await p.locator(TID('canvas-handle-plus')).first().click(); await sleep(p, 1500);
  await p.locator(SB).first().type('AI Agent', {delay: 60}); await sleep(p, 1500); await clean(p);
  await shot(p, 's5_search_agent', {search: TID('node-creator-search-bar'), first: `js:document.querySelector('[data-test-id="item-iterator-item"]')`});
  await p.keyboard.press('Enter'); await sleep(p, 3500); await clean(p);
  console.log('NDV ids:', await visIds(p));
  await shot(p, 's5_agent_ndv', {});
  process.exit(0);
})();
