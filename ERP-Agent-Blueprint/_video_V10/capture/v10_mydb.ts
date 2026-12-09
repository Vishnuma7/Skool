import {connect} from './cdp';
import {mask} from './v10_lib';
(async () => {
  const b = await connect(); const p = await b.contexts()[0].newPage();
  await p.goto('https://www.odoo.com/my/databases', {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(6000);
  console.log('url', p.url());
  await mask(p);
  console.log('db rows:', (await p.evaluate(() => document.body.innerText)).match(/[a-z0-9-]+\.odoo\.com/g)?.slice(0, 10));
  await p.screenshot({path: 'work/recon/r_mydb.jpg', type: 'jpeg', quality: 60});
  await b.close();
})();
