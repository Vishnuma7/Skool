import {page} from './v10_lib';
(async () => {
  const {b, p} = await page('odoo.com');
  console.log(p.url(), 'modals:', await p.locator('.modal:visible').count());
  await p.screenshot({path: 'work/recon/state.jpg', type: 'jpeg', quality: 60});
  await b.close();
})();
