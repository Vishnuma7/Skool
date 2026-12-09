// Step 3: create "Stocky – Error Alerts" in the n8n UI: Create Workflow -> name -> Add first step -> "Error Trigger".
import {connect} from './cdp';
import {N8N, mask} from './v10_lib';
import {clean, shot} from './v05_lib';
export const V10 = ['Stocky – Chat', 'Stocky – Daily Reorder Check', 'Stocky – Supplier Risk Check', 'Stocky – Monday Report', 'Stocky – Error Alerts'];
export const onlyV10 = (names: string[]) => document.querySelectorAll('[data-test-id="resources-list-item"]').forEach((c) => {
  const t = (c.querySelector('[data-test-id="workflow-card-name"], h2, .card-name') || c).textContent || '';
  (c as HTMLElement).style.setProperty('display', names.some((n) => t.trim().startsWith(n)) && !/BACKUP|TEST|Free Lesson/.test(t) ? '' : 'none', 'important'); });
(async () => {
  const b = await connect(); const n = await b.contexts()[0].newPage();
  await n.goto(`${N8N}/home/workflows`); await n.waitForTimeout(5000); await clean(n);
  await n.evaluate(onlyV10, V10); await mask(n);
  await shot(n, 's3_wf_list', {create: `js:[...document.querySelectorAll('button')].find(b => /Create Workflow|Create workflow/.test(b.textContent))`});
  await n.locator('button').filter({hasText: /^Create [Ww]orkflow$/}).first().click(); await n.waitForTimeout(4000); await clean(n);
  // name it
  await n.locator('[data-test-id="workflow-name-input"], [data-test-id="inline-edit-preview"]').first().click(); await n.waitForTimeout(400);
  await n.keyboard.press('Control+A'); await n.keyboard.type('Stocky – Error Alerts', {delay: 25}); await n.keyboard.press('Enter'); await n.waitForTimeout(1500); await clean(n);
  await shot(n, 's3_new_wf', {name: '[data-test-id="workflow-name-input"], [data-test-id="inline-edit-preview"]', add: '[data-test-id="canvas-add-button"]'});
  await n.click('[data-test-id="canvas-add-button"]'); await n.waitForTimeout(1500);
  await n.keyboard.type('Error Trigger', {delay: 40}); await n.waitForTimeout(1500); await clean(n);
  await shot(n, 's3_search_error', {item: `js:[...document.querySelectorAll('[data-test-id="node-creator-item-name"], [data-test-id="item-iterator-item"]')].find(e => /Error Trigger/.test(e.textContent))`});
  await n.keyboard.press('Enter'); await n.waitForTimeout(2500);
  await n.keyboard.press('Escape'); await n.waitForTimeout(1000); await clean(n);
  await shot(n, 's3_error_trigger', {node: '[data-test-id=canvas-node]'});
  await n.keyboard.press('Control+S'); await n.waitForTimeout(3000);
  console.log('url', n.url());
  await n.close(); process.exit(0);
})();
