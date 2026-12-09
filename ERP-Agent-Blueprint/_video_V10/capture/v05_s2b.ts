// Video 5 · S2 part B (continues on the open "V05 Hello World" with the trigger list showing).
import {clean, shot, sleep} from './v05_lib';
const T = (id: string) => `[data-test-id="${id}"]`;
const item = (t: string) => `js:[...document.querySelectorAll('[data-test-id="node-creator-item-name"]')].find(e => e.textContent.trim() === ${JSON.stringify(t)})?.closest('[data-test-id="item-iterator-item"]')`;
import {open} from './v05_lib';
(async () => {
  const p = await open();
  await clean(p);
  console.log(await p.evaluate(`[...document.querySelectorAll('[data-test-id="node-creator-item-name"]')].map(e => e.textContent.trim()).join(' | ')`));
  await shot(p, 's2_triggers', {panel: T('node-creator'), manual: item('Trigger manually'), schedule: item('On a schedule'), webhook: item('On webhook call'), chat: item('On chat message'), app: item('On app event')});
  process.exit(0);
})();
