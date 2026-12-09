// Step 2: AI Agent node -> Add Option -> Max Iterations = 10 (real, on "Stocky – Chat"), then save the workflow.
import {connect} from './cdp';
import {N8N} from './v10_lib';
import {clean, shot} from './v05_lib';
const ID = 'u413JeQfKx6eATIV';
(async () => {
  const b = await connect(); const n = await b.contexts()[0].newPage();
  await n.goto(`${N8N}/workflow/${ID}`); await n.waitForTimeout(6000); await clean(n);
  if (/Hide chat/.test(await n.locator('[data-test-id="workflow-chat-button"]').innerText().catch(() => ''))) { await n.click('[data-test-id="workflow-chat-button"]'); await n.waitForTimeout(1000); }
  await n.locator('[data-test-id=canvas-node][data-node-name="Stocky (AI Agent)"]').dblclick(); await n.waitForTimeout(2500); await clean(n);
  await n.evaluate(() => { const s = document.querySelector('[data-test-id="ndv-parameters"], .ndv-wrapper [class*="scroll"]'); if (s) (s as HTMLElement).scrollTop = 99999; });
  await n.waitForTimeout(800); await clean(n);
  const add = n.locator('button, [role=button]').filter({hasText: /^Add Option$/}).first();
  await shot(n, 's2_agent_ndv', {add: `js:[...document.querySelectorAll('button, [role=button]')].find(e => e.textContent.trim() === 'Add Option')`});
  await add.click(); await n.waitForTimeout(1200); await clean(n);
  const opts = await n.$$eval('.el-select-dropdown__item, [role=option], .el-dropdown-menu__item, li', (els) => els.filter((e) => (e as HTMLElement).offsetParent).map((e) => e.textContent?.trim()).filter((t) => t && t.length < 40));
  console.log('options', opts.slice(0, 20));
  await shot(n, 's2_agent_options', {max: `js:[...document.querySelectorAll('*')].filter(e => e.children.length === 0 && e.offsetParent && e.textContent.trim() === 'Max Iterations').pop()`});
  await n.getByText('Max Iterations', {exact: true}).last().click(); await n.waitForTimeout(1200);
  const inp = n.locator('[data-test-id="parameter-input-maxIterations"] input').first();
  await inp.click(); await n.keyboard.press('Control+A'); await n.keyboard.insertText('10'); await n.keyboard.press('Tab'); await n.waitForTimeout(800); await clean(n);
  await shot(n, 's2_agent_maxit', {max: '[data-test-id="parameter-input-maxIterations"]'});
  await n.keyboard.press('Escape'); await n.waitForTimeout(800);
  await n.keyboard.press('Control+S'); await n.waitForTimeout(2500);
  console.log('saved?', await n.evaluate(() => document.body.innerText.includes('Saved')));
  await n.close(); process.exit(0);
})();
