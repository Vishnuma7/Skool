// Video 5 · S2 part E: fix trigger rects, Executions tab, back to Editor, delete No Operation, save.
import fs from 'fs';
import {clean, open, shot, sleep} from './v05_lib';
const T = (id: string) => `[data-test-id="${id}"]`;
const FIRST = `js:document.querySelectorAll('[data-test-id=canvas-node]')[0]`;
const NOOPJS = `js:[...document.querySelectorAll('[data-test-id=canvas-node]')].find(n => /No Operation/.test(n.getAttribute('data-node-name')))`;
(async () => {
  const p = await open();
  await clean(p);
  if (!/workflow\/[^/?]+$/.test(p.url()) || await p.locator('[data-test-id=canvas-node]').count() === 0) { await p.click(T('radio-button-workflow')).catch(() => {}); await sleep(p, 3000); }
  // Back to editor, delete the No Operation node, save
  await clean(p);
  await p.locator(`[data-test-id=canvas-node][data-node-name*="No Operation"]`).first().click(); await sleep(p, 600);
  await shot(p, 's2_noopsel', {noop: NOOPJS, trigger: FIRST});
  await p.keyboard.press('Delete'); await sleep(p, 1000);
  await p.keyboard.press('Control+s'); await sleep(p, 2000); await clean(p);
  await shot(p, 's2_saved', {trigger: FIRST, name: T('inline-edit-preview')});
  process.exit(0);
})();
