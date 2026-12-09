// Step 1b: gear -> Change Password. Odoo first asks the ADMIN to confirm their own password: the user types it in the
// capture Chrome. Then the bot password (from .env, never shown or printed) goes into the Change Password wizard.
import fs from 'fs';
import {page, ODOO, clean, shot} from './v10_lib';
import {byText} from './snap';
const ENV = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
(async () => {
  const {b, p} = await page('odoo.com');
  await p.goto(`${ODOO}/odoo/users/5`, {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(4500); await clean(p);
  await shot(p, 's1_saved', {gear: '.o_cp_action_menus button, .o_cp_action_menus .dropdown-toggle', name: '[name=name]'});
  await p.locator('.o_cp_action_menus button, .o_cp_action_menus .dropdown-toggle').first().click(); await p.waitForTimeout(900); await clean(p);
  await shot(p, 's1_gear', {change: byText('Change Password', '.o-dropdown--menu .dropdown-item')});
  await p.locator('.o-dropdown--menu .dropdown-item').filter({hasText: 'Change Password'}).first().click(); await p.waitForTimeout(2000); await clean(p);
  await shot(p, 's1_pw_confirm', {pw: '.modal input[type=password]', btn: byText('Confirm Password', '.modal button')});
  await p.bringToFront();
  console.log('WAITING: type your Odoo admin password in the capture Chrome and click Confirm Password'); 
  // wait until the Access Control box is gone and the Change Password wizard is up (max 15 min)
  for (let i = 0; i < 900; i++) {
    const wiz = await p.locator('.modal [name=new_passwd], .modal .o_field_widget[name=new_passwd]').count().catch(() => 0);
    if (wiz) break;
    await p.waitForTimeout(1000);
  }
  await p.waitForTimeout(1500); await clean(p);
  await shot(p, 's1_pw0', {pw: '.modal [name=new_passwd]', btn: 'js:[...document.querySelectorAll(".modal-footer button")].find(b=>/Change Password/.test(b.textContent))'});
  await p.locator('.modal [name=new_passwd] input').first().fill(ENV.STOCKY_BOT_PASSWORD); await p.waitForTimeout(400);
  await p.locator('.modal [name=new_passwd] input').first().evaluate((e) => (e as HTMLInputElement).blur()); await clean(p);
  await shot(p, 's1_pw1', {pw: '.modal [name=new_passwd]', btn: 'js:[...document.querySelectorAll(".modal-footer button")].find(b=>/Change Password/.test(b.textContent))'});
  await p.locator('.modal-footer button').filter({hasText: 'Change Password'}).first().click(); await p.waitForTimeout(3000);
  console.log('DONE password set; modals open:', await p.locator('.modal:visible').count());
  await b.close();
})();
