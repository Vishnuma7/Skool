import {connect} from './cdp';
import {mask} from './v10_lib';
import {emulate, grab} from './snap';
(async () => {
  const b = await connect(); const p = b.contexts()[0].pages().find((x) => x.url().includes('www.odoo.com/my/databases'))!;
  await p.bringToFront();
  const t = p.locator('.o_database_toggle button.o_database_action').first();
  if ((await t.getAttribute('aria-expanded')) !== 'true') await t.click();
  await p.waitForTimeout(800);
  await p.locator('.dropdown-menu.show a, .dropdown-menu.show button').filter({hasText: /^Manage$/}).first().click(); await p.waitForTimeout(3500); await mask(p);
  console.log('url', p.url());
  console.log('modal text:', (await p.evaluate(() => ([...document.querySelectorAll('.modal.show, .modal-dialog, [role=dialog]')].map((m) => (m as HTMLElement).innerText).join('\n---\n') || document.body.innerText.slice(0, 1500)))).slice(0, 1500));
  await emulate(p); await grab(p, 'work/recon/r_mydb_manage.png');
  await b.close();
})();
