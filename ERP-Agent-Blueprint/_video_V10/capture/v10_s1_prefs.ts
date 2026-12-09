// recon: bot -> My Preferences -> Account Security (no key created)
import fs from 'fs';
import {connect} from './cdp';
import {ODOO, clean, recon} from './v10_lib';
const ENV = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
(async () => {
  const b = await connect(); const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto(`${ODOO}/web/login`, {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(2500);
  await p.fill('#login', ENV.STOCKY_BOT_LOGIN); await p.fill('#password', ENV.STOCKY_BOT_PASSWORD); await p.click('button[type=submit]'); await p.waitForTimeout(6000);
  await p.locator('.o_user_menu').click(); await p.waitForTimeout(800);
  await p.locator('.o-dropdown--menu .dropdown-item').filter({hasText: 'My Preferences'}).click(); await p.waitForTimeout(3500); await clean(p);
  console.log('url', p.url(), 'modal', await p.locator('.modal:visible').count());
  console.log('tabs', await p.$$eval('.nav-link', (els) => els.map((e) => e.textContent?.trim())));
  await recon(p, 'r_prefs');
  await p.locator('.nav-link').filter({hasText: /^Security$/}).first().click(); await p.waitForTimeout(1200); await clean(p);
  console.log('buttons', await p.$$eval('button', (els) => els.map((e) => e.textContent?.trim()).filter((t) => t && t.length < 40)));
  await recon(p, 'r_security');
  await b.close();
})();
