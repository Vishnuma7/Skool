// Step 2 rotation, last step: as the bot, delete the OLD key "n8n-Stocky-2026-12" (new one first, old one last).
import fs from 'fs';
import {connect} from './cdp';
import {ODOO, clean, shot} from './v10_lib';
const ENV = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const OLD = 'n8n-Stocky-2026-12';
(async () => {
  const b = await connect(); const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto(`${ODOO}/web/login`, {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(2500);
  await p.fill('#login', ENV.STOCKY_BOT_LOGIN); await p.fill('#password', ENV.STOCKY_BOT_PASSWORD); await p.click('button[type=submit]'); await p.waitForTimeout(6000);
  await p.locator('.o_user_menu').click(); await p.waitForTimeout(800);
  await p.locator('.o-dropdown--menu .dropdown-item').filter({hasText: 'My Preferences'}).click(); await p.waitForTimeout(3500);
  await p.locator('.nav-link').filter({hasText: /^Security$/}).first().click(); await p.waitForTimeout(1500); await clean(p);
  const delOld = `js:[...document.querySelectorAll('.modal button')].find(b => b.textContent.trim() === 'Delete')`;
  await shot(p, 's2_keys_two', {del: delOld});
  await p.evaluate((old) => {
    const t = [...document.querySelectorAll('.modal *')].find((e) => e.children.length === 0 && (e.textContent || '').trim() === old)!;
    let a: HTMLElement | null = t as HTMLElement; while (a && ![...a.querySelectorAll('button')].some((x) => x.textContent!.trim() === 'Delete')) a = a.parentElement;
    [...a!.querySelectorAll('button')].find((x) => x.textContent!.trim() === 'Delete')!.setAttribute('data-del-old', '1');
  }, OLD);
  await p.click('[data-del-old="1"]'); await p.waitForTimeout(1800); await clean(p);
  if (await p.locator('.modal input[type=password]:visible').count()) {
    await p.locator('.modal input[type=password]:visible').last().fill(ENV.STOCKY_BOT_PASSWORD);
    await p.locator('.modal button').filter({hasText: 'Confirm Password'}).last().click(); await p.waitForTimeout(2000); await clean(p);
  }
  for (const t of [/^Ok$/i, /^Confirm$/i, /^Delete$/i]) { const c = p.locator('.modal-footer button').filter({hasText: t}); if (await c.count()) { await shot(p, 's2_del_confirm', {}); await c.last().click(); await p.waitForTimeout(1500); break; } }
  if (!(await p.locator('.nav-link').filter({hasText: /^Security$/}).count())) {
    await p.locator('.o_user_menu').click(); await p.waitForTimeout(800);
    await p.locator('.o-dropdown--menu .dropdown-item').filter({hasText: 'My Preferences'}).click(); await p.waitForTimeout(3500);
  }
  await p.locator('.nav-link').filter({hasText: /^Security$/}).first().click(); await p.waitForTimeout(1500); await clean(p);
  await shot(p, 's2_keys_one', {});
  await b.close();
})();
