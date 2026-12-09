// Step 1e (admin): Purchase -> Configuration -> Settings -> Purchase Order Approval, minimum 5,000 -> Save.
import {page, ODOO, clean, shot, recon} from './v10_lib';
import {byText} from './snap';
const DO = process.env.DO === '1';
(async () => {
  const {b, p} = await page('odoo.com');
  await p.goto(`${ODOO}/odoo/purchase`, {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(4000); await clean(p);
  await p.locator('.o_menu_sections button, .o_menu_sections a').filter({hasText: /^Configuration$/}).first().click(); await p.waitForTimeout(800); await clean(p);
  console.log('cfg menu', await p.$$eval('.o-dropdown--menu .dropdown-item', (els) => els.map((e) => e.textContent?.trim())));
  await shot(p, 's1_po_cfgmenu', {settings: byText('Settings', '.o-dropdown--menu .dropdown-item')});
  await p.locator('.o-dropdown--menu .dropdown-item').filter({hasText: /^Settings$/}).first().click(); await p.waitForTimeout(4000); await clean(p);
  const box = p.locator('.o_setting_box, .o_setting_container .o_setting_box, [id*=po_order_approval], .o_settings_container > div').filter({hasText: 'Purchase Order Approval'}).first();
  await box.scrollIntoViewIfNeeded(); await p.waitForTimeout(600); await clean(p);
  console.log('box', (await box.innerText()).slice(0, 200).replace(/\n/g, ' | '));
  await shot(p, 's1_po_settings0', {box: 'js:[...document.querySelectorAll(".o_setting_box")].find(e=>e.textContent.includes("Purchase Order Approval"))'});
  if (!DO) { await recon(p, 'r_po_settings'); await b.close(); return; }
  await box.locator('input[type=checkbox]').first().check(); await p.waitForTimeout(1200);
  const amt = box.locator('[name=po_double_validation_amount] input, input.o_input').first();
  await amt.fill('5000'); await amt.evaluate((e) => (e as HTMLInputElement).blur()); await p.waitForTimeout(600); await clean(p);
  await shot(p, 's1_po_settings1', {box: 'js:[...document.querySelectorAll(".o_setting_box")].find(e=>e.textContent.includes("Purchase Order Approval"))',
    amount: '[name=po_double_validation_amount]', save: '.o_form_button_save, button[name=execute], .o_control_panel button.btn-primary'});
  await p.locator('.o_form_button_save, .o_control_panel button.btn-primary').filter({hasText: /Save/}).first().click(); await p.waitForTimeout(5000); await clean(p);
  const box2 = p.locator('.o_setting_box').filter({hasText: 'Purchase Order Approval'}).first(); await box2.scrollIntoViewIfNeeded().catch(() => {}); await clean(p);
  await shot(p, 's1_po_settings2', {box: 'js:[...document.querySelectorAll(".o_setting_box")].find(e=>e.textContent.includes("Purchase Order Approval"))'});
  console.log('saved', (await box2.innerText().catch(() => '')).slice(0, 200).replace(/\n/g, ' | '));
  await b.close();
})();
