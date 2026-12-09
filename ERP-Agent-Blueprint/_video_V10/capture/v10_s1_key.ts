// Step 1d: as Stocky Bot (private context): My Preferences -> Security -> Create API Key -> confirm bot password ->
// name "n8n-Stocky-<YYYY-MM>" -> Generate. The key is masked in every shot and written only to the git-ignored .env.
import fs from 'fs';
import {connect} from './cdp';
import {ODOO, clean, shot, recon} from './v10_lib';
import {byText} from './snap';
const envTxt = () => fs.readFileSync('.env', 'utf8');
const ENV = Object.fromEntries(envTxt().split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const [NAME = 'n8n-Stocky-2026-12', VAR = 'STOCKY_BOT_KEY_LIVE', PREFIX = 's1'] = process.argv.slice(2);
if (ENV[VAR]) { console.log(VAR, 'already in .env, stopping'); process.exit(0); }
const DOTS = '••••••••••••••••••••••••••••';
(async () => {
  const b = await connect(); const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto(`${ODOO}/web/login`, {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(2500);
  await p.fill('#login', ENV.STOCKY_BOT_LOGIN); await p.fill('#password', ENV.STOCKY_BOT_PASSWORD); await p.click('button[type=submit]'); await p.waitForTimeout(6000);
  await p.locator('.o_user_menu').click(); await p.waitForTimeout(800); await clean(p);
  await shot(p, `${PREFIX}_bot_menu`, {prefs: byText('My Preferences', '.o-dropdown--menu .dropdown-item')});
  await p.locator('.o-dropdown--menu .dropdown-item').filter({hasText: 'My Preferences'}).click(); await p.waitForTimeout(3500); await clean(p);
  await shot(p, `${PREFIX}_prefs`, {security: 'js:[...document.querySelectorAll(".nav-link")].find(e=>e.textContent.trim()==="Security")'});
  await p.locator('.nav-link').filter({hasText: /^Security$/}).first().click(); await p.waitForTimeout(1200); await clean(p);
  if (process.env.DELETE_FIRST === '1') {
    for (let i = 0; i < 3; i++) {
      const card = p.locator('.modal div').filter({hasText: NAME}).filter({has: p.locator('button', {hasText: /^Delete$/})}).last();
      if (!(await card.count())) break;
      await card.locator('button', {hasText: /^Delete$/}).first().click(); await p.waitForTimeout(1800);
      if (await p.locator('.modal input[type=password]:visible').count()) {
        await p.locator('.modal input[type=password]:visible').last().fill(ENV.STOCKY_BOT_PASSWORD);
        await p.locator('.modal button').filter({hasText: 'Confirm Password'}).last().click(); await p.waitForTimeout(2000);
      }
      for (const t of [/^Ok$/i, /^Confirm$/i, /^Delete$/i]) { const c = p.locator('.modal-footer button').filter({hasText: t}); if (await c.count()) { await c.last().click(); await p.waitForTimeout(1500); break; } }
      console.log('deleted old', NAME);
      // the preferences dialog may have closed: reopen Security
      if (!(await p.locator('.nav-link').filter({hasText: /^Security$/}).count())) {
        await p.locator('.o_user_menu').click(); await p.waitForTimeout(800);
        await p.locator('.o-dropdown--menu .dropdown-item').filter({hasText: 'My Preferences'}).click(); await p.waitForTimeout(3500);
      }
      await p.locator('.nav-link').filter({hasText: /^Security$/}).first().click(); await p.waitForTimeout(1500); await clean(p);
    }
  }
  await shot(p, `${PREFIX}_security`, {create: byText('Create API Key', 'button')});
  await p.locator('button').filter({hasText: 'Create API Key'}).first().click(); await p.waitForTimeout(2500); await clean(p);
  const modals = async () => p.$$eval('.modal:not(.d-none) .modal-title, .modal .modal-header', (els) => els.map((e) => e.textContent?.trim()));
  console.log('after create', await modals());
  // identity check (bot's own password)
  if (await p.locator('.modal input[type=password]:visible').count()) {
    await shot(p, `${PREFIX}_key_confirm0`, {pw: '.modal input[type=password]', btn: byText('Confirm Password', '.modal button')});
    await p.locator('.modal input[type=password]:visible').last().fill(ENV.STOCKY_BOT_PASSWORD); await clean(p);
    await shot(p, `${PREFIX}_key_confirm1`, {pw: '.modal input[type=password]', btn: byText('Confirm Password', '.modal button')});
    await p.locator('.modal button').filter({hasText: 'Confirm Password'}).last().click(); await p.waitForTimeout(2500); await clean(p);
    console.log('after confirm', await modals());
  }
  const desc = p.locator('.modal [name=name] input:visible').last();
  if (!(await desc.count())) { await recon(p, `${PREFIX}_key_unexpected`); console.log('no description field, stopping'); await b.close(); return; }
  await shot(p, `${PREFIX}_key_new0`, {name: '.modal [name=name]', dur: '.modal [name=duration]', gen: byText('Create Key', '.modal button')});
  await desc.fill(NAME); await p.waitForTimeout(300);
  await p.locator('.modal label, .modal .btn, .modal span').filter({hasText: /^RPC$/}).first().click().catch(() => {});
  await p.locator('.modal label, .modal .btn, .modal span').filter({hasText: /^1 Month$/}).first().click().catch(() => {});
  await p.waitForTimeout(400);
  await desc.evaluate((e) => (e as HTMLInputElement).blur()); await clean(p);
  await shot(p, `${PREFIX}_key_new1`, {name: '.modal [name=name]', dur: '.modal [name=duration]', gen: byText('Create Key', '.modal button')});
  await p.locator('.modal button').filter({hasText: /^Create Key$/}).last().click(); await p.waitForTimeout(2500);
  const key = await p.evaluate(() => {
    const els = [...document.querySelectorAll('.modal code, .modal [name=key] span, .modal [name=key] input, .modal pre')] as HTMLElement[];
    (window as any).__shapes = els.map((e) => ((e as HTMLInputElement).value || e.textContent || '').trim()).map((t) => t.length + ':' + t.slice(0, 40).replace(/[a-z]/g, 'a').replace(/[A-Z]/g, 'A').replace(/[0-9]/g, '9'));
    const el = els.find((e) => /^[A-Za-z0-9_\-]{20,}$/.test(((e as HTMLInputElement).value || e.textContent || '').trim()));
    return el ? ((el as HTMLInputElement).value || el.textContent || '').trim() : '';
  });
  console.log('shapes', await p.evaluate(() => (window as any).__shapes));
  if (!/^[A-Za-z0-9_\-]{20,}$/.test(key)) { await p.evaluate(() => document.querySelectorAll('.modal code, .modal pre').forEach((e) => (e.textContent = '••••'))); await recon(p, `${PREFIX}_key_unexpected`); console.log('key not found, stopping (len', key.length, ')'); await b.close(); return; }
  fs.appendFileSync('.env', `${VAR}=${key}\n`);
  await p.evaluate(({k, m}) => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n: Node | null;
    while ((n = w.nextNode())) if (n.textContent?.includes(k)) n.textContent = n.textContent.split(k).join(m);
    document.querySelectorAll('input').forEach((i) => { if (i.value === k) i.value = m; });
  }, {k: key, m: key.slice(0, 6) + DOTS + key.slice(-4)});
  await clean(p);
  await shot(p, `${PREFIX}_key_shown`, {key: '.modal code, .modal [name=key]', copy: '.modal .o_clipboard_button, .modal button.fa-clone', done: byText('Done, I have saved it', '.modal button')});
  await p.locator('.modal button').filter({hasText: /^Done/}).last().click().catch(() => {}); await p.waitForTimeout(2000); await clean(p);
  await shot(p, `${PREFIX}_keys_list`, {});
  console.log('key saved to .env as', VAR, '(length', key.length + ')');
  await b.close();
})();
