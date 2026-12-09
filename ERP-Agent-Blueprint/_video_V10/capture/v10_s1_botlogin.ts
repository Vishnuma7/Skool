// Step 1c (recon + shots): log in as Stocky Bot in a separate private (incognito) context and open My Profile.
import fs from 'fs';
import {connect} from './cdp';
import {ODOO, clean, shot, recon} from './v10_lib';
import {byText} from './snap';
const ENV = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
(async () => {
  const b = await connect();
  const ctx = await b.newContext();           // private window: no admin cookies
  const p = await ctx.newPage();
  await p.goto(`${ODOO}/web/login`, {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(3000); await clean(p);
  await shot(p, 's1_bot_login0', {login: '#login', pw: '#password', btn: 'button[type=submit]'});
  await p.fill('#login', ENV.STOCKY_BOT_LOGIN); await p.fill('#password', ENV.STOCKY_BOT_PASSWORD); await clean(p);
  await shot(p, 's1_bot_login1', {login: '#login', pw: '#password', btn: 'button[type=submit]'});
  await p.click('button[type=submit]'); await p.waitForTimeout(6000); await clean(p);
  await shot(p, 's1_bot_home', {avatar: '.o_user_menu'});
  const apps = await p.$$eval('.o_app', (els) => els.map((e) => e.textContent?.trim()));
  console.log('bot apps', apps);
  await p.click('.o_user_menu button, .o_user_menu .dropdown-toggle'); await p.waitForTimeout(900); await clean(p);
  console.log('user menu', await p.$$eval('.o-dropdown--menu .dropdown-item', (els) => els.map((e) => e.textContent?.trim())));
  await shot(p, 's1_bot_menu', {profile: byText('My Profile', '.o-dropdown--menu .dropdown-item'), prefs: byText('Preferences', '.o-dropdown--menu .dropdown-item')});
  await b.close();
})();
