// recon + delete the unsaved key: bot -> My Preferences -> Security -> API key list
import fs from 'fs';
import {connect} from './cdp';
import {ODOO, clean, recon} from './v10_lib';
const ENV = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
(async () => {
  const b = await connect(); const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto(`${ODOO}/web/login`, {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(2500);
  await p.fill('#login', ENV.STOCKY_BOT_LOGIN); await p.fill('#password', ENV.STOCKY_BOT_PASSWORD); await p.click('button[type=submit]'); await p.waitForTimeout(6000);
  await p.locator('.o_user_menu').click(); await p.waitForTimeout(800);
  await p.locator('.o-dropdown--menu .dropdown-item').filter({hasText: 'My Preferences'}).click(); await p.waitForTimeout(3500);
  await p.locator('.nav-link').filter({hasText: /^Security$/}).first().click(); await p.waitForTimeout(1500); await clean(p);
  await recon(p, 'r_keys');
  const rows = p.locator('.modal tr, .modal .o_data_row').filter({hasText: 'n8n-Stocky-2026-12'});
  console.log('rows', await rows.count(), await rows.first().evaluate((e) => e.outerHTML.slice(0, 700)).catch(() => ''));
  await b.close();
})();
