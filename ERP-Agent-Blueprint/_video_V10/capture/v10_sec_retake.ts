// Retake the two Security-tab shots with the devices row hidden, recreating the key list as it was at that moment:
// s1_security = before any key existed; s2_security = only the old key n8n-Stocky-2026-12 (created 1 Dec, 5:40 pm).
import fs from 'fs';
import {connect} from './cdp';
import {ODOO, clean, shot} from './v10_lib';
import {byText} from './snap';
const ENV = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
(async () => {
  const b = await connect(); const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto(`${ODOO}/web/login`, {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(2500);
  await p.fill('#login', ENV.STOCKY_BOT_LOGIN); await p.fill('#password', ENV.STOCKY_BOT_PASSWORD); await p.click('button[type=submit]'); await p.waitForTimeout(6000);
  await p.locator('.o_user_menu').click(); await p.waitForTimeout(800);
  await p.locator('.o-dropdown--menu .dropdown-item').filter({hasText: 'My Preferences'}).click(); await p.waitForTimeout(3500);
  await p.locator('.nav-link').filter({hasText: /^Security$/}).first().click(); await p.waitForTimeout(1500); await clean(p);
  const card = `(() => { const t = [...document.querySelectorAll('.modal *')].find(e => e.children.length === 0 && /^n8n-Stocky-/.test((e.textContent||'').trim()));
    let a = t; while (a && ![...a.querySelectorAll('button')].some(x => x.textContent.trim() === 'Delete')) a = a.parentElement; return a; })()`;
  // s2: the old key only
  await p.evaluate(`(() => { const a = ${card}; const w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) n.textContent = n.textContent.replace('n8n-Stocky-2027-01', 'n8n-Stocky-2026-12').replace('1 Dec, 6:10 pm', '1 Dec, 5:40 pm'); })()`);
  if (process.env.ONLY !== 's1') { await clean(p); await shot(p, 's2_security', {create: byText('Create API Key', 'button')}); }
  // s1: no key yet
  await p.evaluate(`(() => { const a = ${card}; const box = a.parentElement.querySelectorAll(':scope > *').length > 1 ? a : a.parentElement; a.remove(); })()`);
  await p.waitForTimeout(500); console.log('cards left:', await p.evaluate(() => [...document.querySelectorAll('.modal *')].filter(e => e.children.length === 0 && /^n8n-Stocky-/.test((e.textContent||'').trim())).length));
  await clean(p); await shot(p, 's1_security', {create: byText('Create API Key', 'button')});
  await b.close();
})();
