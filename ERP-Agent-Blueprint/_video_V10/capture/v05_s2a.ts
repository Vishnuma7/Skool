// Video 5 · S2 part A: new workflow canvas → rename → trigger list. Creates the real "V05 Hello World" workflow.
import {clean, N8N, open, shot, sleep} from './v05_lib';
const T = (id: string) => `[data-test-id="${id}"]`;
(async () => {
  const p = await open();
  await p.goto(`${N8N}/workflow/new`); await p.waitForSelector('text=Add first step', {timeout: 30000}); await sleep(p, 2500);
  await clean(p);
  await shot(p, 's2_canvas', {name: T('inline-edit-preview'), addFirst: T("canvas-add-first-step-button"), editorTab: T("radio-button-workflow"), execTab: T('radio-button-executions')});
  await p.click(T('inline-edit-preview')); await sleep(p, 600);
  await p.keyboard.press('Control+A'); await p.keyboard.type('V05 Hello World', {delay: 40}); await sleep(p, 300);
  await clean(p); await shot(p, 's2_naming', {name: T('inline-edit-input')});
  await p.keyboard.press('Enter'); await sleep(p, 2500); await clean(p);
  await shot(p, 's2_named', {name: T('inline-edit-preview')});
  console.log('url', p.url());
  // trigger list
  await p.click(T("canvas-add-first-step-button")); await sleep(p, 1800); await clean(p);
  const item = (t: string) => `js:[...document.querySelectorAll('[data-test-id="node-creator-item-name"]')].find(e => e.textContent.trim() === ${JSON.stringify(t)})?.closest('[data-test-id="item-iterator-item"], [class*="item"]')`;
  await shot(p, 's2_triggers', {panel: T('node-creator'), manual: item('Trigger manually'), schedule: item('On a schedule'), webhook: item('On webhook call'), chat: item('On chat message'), app: item('On app event')});
  console.log(await p.evaluate(`[...document.querySelectorAll('[data-test-id="node-creator-item-name"]')].map(e => e.textContent.trim()).join(' | ')`));
  process.exit(0);
})();
