import {page} from './v10_lib';
(async () => {
  const {b, p} = await page('odoo.com');
  await p.locator('.modal input[type=password]').fill('').catch(() => {});
  await p.locator('.modal button').filter({hasText: /^Discard$/}).first().click().catch(() => p.locator('.modal .btn-close').first().click());
  await p.waitForTimeout(1000);
  console.log('modals open:', await p.locator('.modal:visible').count(), p.url());
  await b.close();
})();
