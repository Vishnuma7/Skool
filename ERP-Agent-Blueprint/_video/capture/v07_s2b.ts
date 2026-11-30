import {open, shot, peek, byText} from './v07_util';
import {prep} from './snap';
(async () => {
  const {p} = await open(); await prep(p);
  await p.click('[data-test-id=inline-edit-preview]'); await p.waitForTimeout(500);
  await p.keyboard.press('Meta+A'); await p.keyboard.type('Stocky – Morning Reorder', {delay: 40}); await p.waitForTimeout(400);
  await shot(p, 's2_name_typed', {name: '[data-test-id=inline-edit-input]'}, true);
  await p.keyboard.press('Escape'); await p.waitForTimeout(800);
  await p.click('[data-test-id=canvas-add-first-step-button]'); await p.waitForTimeout(2500);
  const inp = p.locator('[data-test-id=node-creator] input').first();
  await inp.waitFor({timeout: 30000});
  await inp.type('schedule', {delay: 80}); await p.waitForTimeout(3000);
  await shot(p, 's2_trigger_search', {item: byText('Schedule Trigger', '[data-test-id=node-creator] *'), search: '[data-test-id=node-creator] input'});
  await peek(p, 's2_tsearch');
  process.exit(0);
})();
