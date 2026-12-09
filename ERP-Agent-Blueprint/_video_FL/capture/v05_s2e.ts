// Video 5 · S2 part E: fix trigger rects, Executions tab, back to Editor, delete No Operation, save.
import fs from 'fs';
import {clean, open, shot, sleep} from './v05_lib';
const T = (id: string) => `[data-test-id="${id}"]`;
const FIRST = `js:document.querySelectorAll('[data-test-id=canvas-node]')[0]`;
const NOOPJS = `js:[...document.querySelectorAll('[data-test-id=canvas-node]')].find(n => /No Operation/.test(n.getAttribute('data-node-name')))`;
(async () => {
  const p = await open();
  await clean(p);
  const r = await p.evaluate(`(() => { const e = document.querySelectorAll('[data-test-id=canvas-node]')[0].getBoundingClientRect(); return {x: e.x, y: e.y, w: e.width, h: e.height}; })()`);
  for (const f of ['s2_connected', 's2_ran']) { const j = JSON.parse(fs.readFileSync(`public/cap/${f}.json`, 'utf8')); j.trigger = r; fs.writeFileSync(`public/cap/${f}.json`, JSON.stringify(j, null, 1)); }
  await shot(p, 's2_ranbtns', {runTrig: `js:[...document.querySelectorAll('button')].find(b => /Execute workflow/.test(b.textContent))`, runBottom: T('execute-workflow-button'), trigger: FIRST, noop: NOOPJS});
  // Executions tab
  await p.click(T('radio-button-executions')); await sleep(p, 4000); await clean(p);
  await shot(p, 's2_execs', {tab: T('radio-button-executions'), editorTab: T('radio-button-workflow'), first: `js:document.querySelector('[data-test-id="execution-list-item"], [data-test-id*="execution"] li, .execution-card')`});
  // Back to editor, delete the No Operation node, save
  await p.click(T('radio-button-workflow')); await sleep(p, 3000); await clean(p);
  await p.locator(NOOPJS.slice(3).startsWith('[') ? 'x' : `[data-test-id=canvas-node][data-node-name*="No Operation"]`).first().click(); await sleep(p, 600);
  await shot(p, 's2_noopsel', {noop: NOOPJS, trigger: FIRST});
  await p.keyboard.press('Delete'); await sleep(p, 1000);
  await p.keyboard.press('Control+s'); await sleep(p, 2000); await clean(p);
  await shot(p, 's2_saved', {trigger: FIRST, name: T('inline-edit-preview')});
  process.exit(0);
})();
