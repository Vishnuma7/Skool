import {page, ODOO, clean, recon} from './v10_lib';
(async () => {
  const {b, p} = await page('odoo.com');
  await p.goto(`${ODOO}/odoo/action-base.action_res_users/new`, {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(4000); await clean(p);
  const sel = await p.$$eval('select', (els) => els.map((e) => {
    const lab = e.closest('.o_wrap_field, .o_cell, div')?.parentElement?.textContent?.trim().split('\n')[0].slice(0, 30);
    return {name: e.getAttribute('name') || e.id, lab, opts: [...(e as HTMLSelectElement).options].map((o) => o.text)};
  }));
  console.log(JSON.stringify(sel).slice(0, 1500));
  await p.getByLabel('User', {exact: true}).check().catch((e) => console.log('radio', String(e).slice(0, 100)));
  await p.waitForTimeout(1200); await recon(p, 'r_role_user');
  await b.close();
})();
