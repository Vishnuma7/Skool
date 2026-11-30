// V07 Section 2 (Step 1), part A: overview, new empty workflow, name typed, trigger search, schedule trigger default.
import {open, shot, peek, byText} from './v07_util';
import {prep} from './snap';
import {n8n} from './cdp';
(async () => {
  const {p} = await open();
  await p.goto('https://brightleaf.app.n8n.cloud/home/workflows', {waitUntil: 'domcontentloaded'});
  await p.getByText('Stocky v1', {exact: false}).first().waitFor({timeout: 120000}); await prep(p); await p.waitForTimeout(2500);
  await shot(p, 's2_overview', {create: byText('Create workflow', 'button')});
  await p.goto('https://brightleaf.app.n8n.cloud/workflow/new', {waitUntil: 'domcontentloaded'});
  await p.getByText('Add first step', {exact: false}).first().waitFor({timeout: 120000}); await prep(p); await p.waitForTimeout(2500);
  await shot(p, 's2_canvas_empty', {name: '[data-test-id=workflow-name-input]', first: byText('Add first step')});
  await peek(p, 's2_empty');
  // name typed (do not press Enter: nothing is saved)
  await p.locator('[data-test-id=workflow-name-input]').first().click(); await p.waitForTimeout(600);
  await p.keyboard.press('Meta+a'); await p.keyboard.type('Stocky – Morning Reorder', {delay: 30}); await p.waitForTimeout(600);
  await shot(p, 's2_name_typed', {name: '[data-test-id=workflow-name-input]'}, true);
  await p.keyboard.press('Escape'); await p.waitForTimeout(800);
  await p.getByText('Add first step', {exact: false}).first().click(); await p.waitForTimeout(2500);
  const inp = p.locator('[data-test-id=node-creator] input').first();
  await inp.type('schedule', {delay: 80}); await p.waitForTimeout(3000);
  await shot(p, 's2_trigger_search', {item: byText('Schedule Trigger', '[data-test-id=node-creator] *'), search: '[data-test-id=node-creator] input'});
  await peek(p, 's2_tsearch');
  // what got saved?
  const list: any = await n8n(p, 'GET', '/workflows');
  console.log(list.json.data.map((w: any) => [w.id, w.name]));
  process.exit(0);
})();
