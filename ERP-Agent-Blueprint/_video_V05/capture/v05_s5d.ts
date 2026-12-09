// Video 5 · S5 part D: AI Agent output, Executions logbook, and the "10 days" challenge (prompt restored afterwards).
import fs from 'fs';
import {clean, shot, sleep} from './v05_lib';
import {TID} from './v05_s5a';
import {PROMPT, wfPage} from './v05_s5b';
const AGENT = '[data-test-id=canvas-node][data-node-name="AI Agent"]';
const outText = (p: any) => p.evaluate(`(() => { const o = document.querySelector('[data-test-id="ndv"] [data-test-id="output-panel"], [data-test-id="ndv"] [data-test-id*="output"]'); return o ? o.innerText : document.querySelector('[data-test-id="ndv"]')?.innerText || ''; })()`) as Promise<string>;
const setPrompt = async (p: any, text: string) => {
  const ta = p.locator('[data-test-id="ndv"] [data-test-id="parameter-input-text"] textarea').first();
  await ta.click(); await p.keyboard.press('Control+A'); await p.keyboard.insertText(text); await sleep(p, 600);
  await p.mouse.click(960, 900); await sleep(p, 500);
};
(async () => {
  const p = await wfPage();
  // output of the first run
  await p.dblclick(AGENT); await sleep(p, 2500);
  await p.locator('[data-test-id="ndv"] [data-test-id="radio-button-json"], [data-test-id="ndv"] button:has-text("JSON")').last().click().catch(() => {});
  await sleep(p, 800);
  // prefer the readable "Table"/"Schema" view if it shows the whole email
  await p.locator('[data-test-id="ndv"]').getByText('Table', {exact: true}).last().click().catch(() => {});
  await sleep(p, 1200); await clean(p);
  const t1 = await outText(p);
  fs.writeFileSync('work/s5_output_3days.txt', t1);
  console.log('---- OUTPUT (3 days) ----\n' + t1.slice(0, 1500));
  await shot(p, 's5_output', {output: '[data-test-id="ndv"] [data-test-id="output-panel"]', params: '[data-test-id="ndv"] [data-test-id="node-parameters"]'});
  await p.click(TID('ndv-close-button')); await sleep(p, 1200);
  // executions logbook
  await p.click(TID('radio-button-executions')); await sleep(p, 4000); await clean(p);
  await shot(p, 's5_execs', {tab: TID('radio-button-executions'), first: `js:document.querySelector('[data-test-id="execution-list-item"]') || [...document.querySelectorAll('a, li, div')].find(e => /Succeeded in/.test(e.textContent) && e.getBoundingClientRect().width < 400)`});
  await p.click(TID('radio-button-workflow')); await sleep(p, 3000);
  // challenge: 10 days late
  await p.dblclick(AGENT); await sleep(p, 2000);
  await setPrompt(p, PROMPT.replace('was 3 days ago', 'was 10 days ago'));
  await p.click(TID('ndv-close-button')); await sleep(p, 1000);
  await p.click(TID('execute-workflow-button')); await sleep(p, 12000);
  await p.dblclick(AGENT); await sleep(p, 2500);
  await p.locator('[data-test-id="ndv"]').getByText('Table', {exact: true}).last().click().catch(() => {}); await sleep(p, 1000); await clean(p);
  const t2 = await outText(p);
  fs.writeFileSync('work/s5_output_10days.txt', t2);
  console.log('---- OUTPUT (10 days) ----\n' + t2.slice(0, 1500));
  await shot(p, 's5_output10', {output: '[data-test-id="ndv"] [data-test-id="output-panel"]'});
  // restore the 3-day prompt and save
  await setPrompt(p, PROMPT);
  await p.click(TID('ndv-close-button')); await sleep(p, 1000);
  await p.keyboard.press('Control+s'); await sleep(p, 1500);
  console.log('restored + saved');
  process.exit(0);
})();
