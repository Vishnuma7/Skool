import {connect} from './cdp';
import {mask} from './v10_lib';
import {emulate, grab} from './snap';
(async () => {
  const b = await connect(); const p = b.contexts()[0].pages().find((x) => x.url().includes('www.odoo.com/my/databases'))!;
  await p.bringToFront();
  const t = p.locator('.o_database_toggle button.o_database_action').first();
  if ((await t.getAttribute('aria-expanded')) !== 'true') await t.click();
  await p.waitForTimeout(1200); await mask(p);
  console.log('db menu:', await p.evaluate(() => [...document.querySelectorAll('.dropdown-menu.show')].map((m) => [...m.querySelectorAll('a, button')].map((e) => (e.textContent || '').trim().replace(/\s+/g, ' '))).flat()));
  await emulate(p); await grab(p, 'work/recon/r_mydb_gear.png');
  await t.click(); await b.close();
})();
