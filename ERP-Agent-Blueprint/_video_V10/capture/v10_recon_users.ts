import {page, ODOO, clean, recon} from './v10_lib';
(async () => {
  const {b, p} = await page('odoo.com');
  await clean(p);
  await p.goto(`${ODOO}/odoo/action-base.action_res_users`, {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(4000); await clean(p);
  await recon(p, 'r_users');
  await p.goto(`${ODOO}/odoo/action-base.action_res_users/new`, {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(4000); await clean(p);
  await recon(p, 'r_user_new');
  const tabs = await p.$$eval('.o_notebook .nav-link', (els) => els.map((e) => e.textContent?.trim()));
  console.log('tabs', tabs);
  await p.evaluate(() => window.scrollTo(0, 600)); await p.waitForTimeout(500); await recon(p, 'r_user_new2');
  await b.close();   // the unsaved form is discarded
})();
