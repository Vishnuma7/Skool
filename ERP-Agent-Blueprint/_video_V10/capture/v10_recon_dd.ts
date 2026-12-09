import {page, ODOO, clean, recon} from './v10_lib';
(async () => {
  const {b, p} = await page('odoo.com');
  await p.goto(`${ODOO}/odoo/action-base.action_res_users/new`, {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(4000); await clean(p);
  await p.getByLabel('User', {exact: true}).check(); await p.waitForTimeout(800);
  const id = await p.locator('label:text-is("Purchase")').first().getAttribute('for');
  console.log('id', id, await p.locator(`#${id}`).evaluate((e) => e.outerHTML.slice(0, 600)));
  await p.locator(`#${id}`).click(); await p.waitForTimeout(800);
  console.log('opts', await p.$$eval('.dropdown-menu .dropdown-item, .o-dropdown--menu .dropdown-item, ul.ui-autocomplete li, .o-autocomplete--dropdown-menu li', (els) => els.map((e) => e.textContent?.trim())));
  await recon(p, 'r_dd');
  await b.close();
})();
