// Step 4: versioning. "Stocky – Daily Reorder Check" -> ... -> Duplicate as "... – BACKUP 2026-12-01" (left inactive),
// then ... -> Export JSON (the "download" of the recipe card), saved to work/backup/.
import fs from 'fs';
import {connect} from './cdp';
import {N8N} from './v10_lib';
import {clean, shot} from './v05_lib';
const ID = 'MsVviI0NPAB4qRI7';
const NAME = 'Stocky – Daily Reorder Check – BACKUP 2026-12-01';
const txt = (t: string) => `js:[...document.querySelectorAll('*')].filter(e => e.children.length === 0 && e.offsetParent && e.textContent.trim() === ${JSON.stringify(t)}).pop()`;
(async () => {
  const b = await connect(); const ctx = b.contexts()[0]; const n = await ctx.newPage();
  await n.goto(`${N8N}/workflow/${ID}`); await n.waitForTimeout(6000); await clean(n);
  await shot(n, 's4_reorder_canvas', {menu: '[data-test-id="workflow-menu"]'});
  await n.click('[data-test-id="workflow-menu"]'); await n.waitForTimeout(1000); await clean(n);
  await shot(n, 's4_menu_dup', {dup: txt('Duplicate'), exp: txt('Export JSON')});
  await n.getByText('Duplicate', {exact: true}).last().click(); await n.waitForTimeout(1500); await clean(n);
  const inp = n.locator('.el-dialog input, [role=dialog] input').first();
  await inp.click(); await n.keyboard.press('Control+A'); await n.keyboard.insertText(NAME); await n.waitForTimeout(600); await clean(n);
  await shot(n, 's4_dup_dialog', {name: '.el-dialog input, [role=dialog] input', save: `js:[...document.querySelectorAll('.el-dialog button, [role=dialog] button')].pop()`});
  const before = ctx.pages().length;
  await n.locator('.el-dialog button, [role=dialog] button').filter({hasText: /^(Duplicate|Save)$/}).last().click(); await n.waitForTimeout(5000);
  const nw = ctx.pages().length > before ? ctx.pages()[ctx.pages().length - 1] : n;
  await nw.waitForTimeout(3000); await clean(nw);
  await shot(nw, 's4_backup_open', {name: '[data-test-id="workflow-name-input"], [data-test-id="inline-edit-preview"]'});
  console.log('backup url', nw.url());
  if (nw !== n) await nw.close();
  // download (Export JSON) of the working version
  await n.goto(`${N8N}/workflow/${ID}`); await n.waitForTimeout(5000); await clean(n);
  await n.click('[data-test-id="workflow-menu"]'); await n.waitForTimeout(1000); await clean(n);
  const dl = n.waitForEvent('download', {timeout: 20000});
  await n.getByText('Export JSON', {exact: true}).last().click();
  const d = await dl; fs.mkdirSync('work/backup', {recursive: true});
  await d.saveAs('work/backup/' + d.suggestedFilename()); console.log('downloaded', d.suggestedFilename());
  await n.close(); process.exit(0);
})();
