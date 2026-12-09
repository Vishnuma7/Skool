// recon: bot avatar menu + My Profile page tabs (private context)
import fs from 'fs';
import {connect} from './cdp';
import {ODOO, clean, recon} from './v10_lib';
const ENV = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
(async () => {
  const b = await connect(); const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto(`${ODOO}/web/login`, {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(2500);
  await p.fill('#login', ENV.STOCKY_BOT_LOGIN); await p.fill('#password', ENV.STOCKY_BOT_PASSWORD); await p.click('button[type=submit]'); await p.waitForTimeout(6000);
  console.log('um', await p.locator('.o_user_menu').evaluate((e) => e.outerHTML.slice(0, 400)));
  await p.locator('.o_user_menu').click(); await p.waitForTimeout(1000); await clean(p);
  console.log('items', await p.$$eval('.o-dropdown--menu .dropdown-item, .o-dropdown--menu a', (els) => els.map((e) => e.textContent?.trim())));
  await recon(p, 'r_bot_menu');
  await b.close();
})();
