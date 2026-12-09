// Step 3: odoo.com My Databases (Vishnu's account, masked) + the trial's gear menu (no Duplicate on a trial).
import {connect} from './cdp';
import {clean, shot} from './v10_lib';
(async () => {
  const b = await connect(); const p = b.contexts()[0].pages().find((x) => x.url().includes('www.odoo.com/my/databases'))!;
  await p.bringToFront();
  const t = p.locator('.o_database_toggle button.o_database_action').first();
  if ((await t.getAttribute('aria-expanded')) === 'true') { await t.click(); await p.waitForTimeout(600); }
  await clean(p);
  await shot(p, 's3_mydb', {gear: '.o_database_toggle button.o_database_action'});
  await t.click(); await p.waitForTimeout(1200);
  await shot(p, 's3_mydb_gear', {menu: '.dropdown-menu.show', trial: `js:[...document.querySelectorAll('.dropdown-menu.show *')].find(e => e.children.length === 0 && e.textContent.trim() === 'Trial')`});
  await t.click(); await b.close();
})();
