// Video 5 · S5 part B: prompt source → "Define below", the user prompt, the System Message option, close the panel.
import {connect} from './cdp';
import {clean, shot, sleep} from './v05_lib';
import {TID, visIds} from './v05_s5a';
export const PROMPT = `Write a short, friendly follow-up email to our supplier Global Lift Parts in Shenzhen.
Facts:
- Purchase order: P00027
- Item: BL-1005 Pallet Jack Wheels (set), quantity 40
- Expected delivery date was 3 days ago and we have not received any shipping update
- Our stock is down to 18 sets and our reorder point is 25
Ask for the tracking number and a confirmed new delivery date by Friday.
Sign it as: Sarah Mitchell, Procurement & Inventory Manager, BrightLeaf Supplies, Columbus, Ohio.`;
export const SYSTEM = `You are Stocky, the procurement assistant at BrightLeaf Supplies, an industrial and packaging supplies distributor in Columbus, Ohio, USA.
You write clear, polite, professional emails to suppliers.
Keep every email under 120 words, include a subject line, and never invent facts that are not in the request.`;
export const wfPage = async () => {
  const b = await connect();
  const p = b.contexts()[0].pages().find((x) => x.url().includes('6NfBNlkIplvhEgsT'));
  if (!p) throw new Error('V05 Hello World tab not found');
  return p;
};
const paramBox = (label: string) => `js:[...document.querySelectorAll('[data-test-id="ndv"] [data-test-id^="parameter-input"], [data-test-id="ndv"] .parameter-item')].find(e => (e.closest('[data-test-id^="parameter-item"], .parameter-item, [class*="parameter"]')?.textContent || '').includes(${JSON.stringify(label)}))`;
if (require.main === module) (async () => {
  const p = await wfPage();
  const SRC = '[data-test-id="ndv"] [data-test-id="parameter-input-promptType"]';
  await p.locator(SRC).first().click(); await sleep(p, 1000); await clean(p);
  const opt = `js:[...document.querySelectorAll('.el-select-dropdown__item, [role=option]')].find(e => e.getBoundingClientRect().width > 0 && /Define below/.test(e.textContent))`;
  await shot(p, 's5_source_open', {source: SRC, define: opt});
  await p.locator('.el-select-dropdown__item, [role=option]').filter({hasText: 'Define below'}).first().click(); await sleep(p, 1200); await clean(p);
  console.log('ndv params:', await visIds(p, '[data-test-id="ndv"]'));
  const promptSel = `[data-test-id="ndv"] [data-test-id="parameter-input-text"]`;
  await shot(p, 's5_define', {source: SRC, prompt: promptSel});
  // type the prompt
  await p.locator(`${promptSel} textarea, ${promptSel} [contenteditable], ${promptSel} input`).first().click(); await sleep(p, 500);
  await p.keyboard.insertText(PROMPT); await sleep(p, 800);
  await p.locator('[data-test-id="ndv"]').getByText('Prompt (User Message)', {exact: true}).first().click().catch(() => {}); await sleep(p, 600); await clean(p);
  await shot(p, 's5_prompt', {prompt: promptSel});
  // Options > Add Option > System Message
  await p.locator('[data-test-id="ndv"]').getByText('Add Option', {exact: true}).first().click(); await sleep(p, 1000); await clean(p);
  await shot(p, 's5_addoption', {addOption: `js:[...document.querySelectorAll('[data-test-id="ndv"] button, [data-test-id="ndv"] *')].filter(e => e.children.length <= 1 && e.textContent.trim() === 'Add Option')[0]`, sys: `js:[...document.querySelectorAll('.el-select-dropdown__item, [role=option], li')].find(e => e.getBoundingClientRect().width > 0 && e.textContent.trim() === 'System Message')`});
  await p.locator('.el-select-dropdown__item, [role=option], li').filter({hasText: /^System Message$/}).first().click(); await sleep(p, 1200);
  const sysSel = `[data-test-id="ndv"] [data-test-id="parameter-input-systemMessage"]`;
  console.log('sys field present:', await p.locator(sysSel).count());
  await p.locator(`${sysSel} textarea, ${sysSel} [contenteditable], ${sysSel} input`).first().click(); await sleep(p, 400);
  await p.keyboard.press('Control+A'); await p.keyboard.insertText(SYSTEM); await sleep(p, 800);
  await p.locator('[data-test-id="ndv"]').getByText('Prompt (User Message)', {exact: true}).first().click().catch(() => {}); await sleep(p, 600); await clean(p);
  await shot(p, 's5_system', {sys: sysSel, prompt: promptSel});
  await p.click(TID('ndv-close-button')); await sleep(p, 2000); await clean(p);
  console.log('canvas nodes:', await p.evaluate(`[...document.querySelectorAll('[data-test-id=canvas-node]')].map(n => n.getAttribute('data-node-name')).join('|')`));
  await shot(p, 's5_plugs', {agent: '[data-test-id=canvas-node][data-node-name="AI Agent"]', chatPlus: `js:[...document.querySelectorAll('[data-test-id="canvas-handle-plus"]')].find(e => /Chat Model/i.test((e.closest('[data-handle-type], [class*="handle"]')?.textContent || '') + (e.parentElement?.parentElement?.textContent || '')))`});
  process.exit(0);
})();
