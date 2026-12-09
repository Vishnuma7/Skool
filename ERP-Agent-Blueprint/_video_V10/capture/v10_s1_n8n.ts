// Step 1f (n8n): the current admin credential (looked at, not changed), then a NEW "Odoo – Stocky Bot (LIVE)" credential
// with the bot login + bot key. Keys masked in shots; the Video 5 credential is left exactly as it is.
import fs from 'fs';
import {connect} from './cdp';
import {N8N} from './v10_lib';
import {clean, shot} from './v05_lib';
const env = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const DOTS = '••••••••••••••••••••••••';
const NAME = process.env.CRED_NAME ?? 'Odoo – Stocky Bot (LIVE)';
const KEY = env[process.env.KEY_VAR ?? 'STOCKY_BOT_KEY_LIVE'];
const DB = process.env.DB ?? env.ODOO_DB; const URL = process.env.URL ?? env.ODOO_URL; const P = process.env.PREFIX ?? 's1';
const SHOW = (names: string[]) => `document.querySelectorAll('[data-test-id="resources-list-item"]').forEach((c) => { const t = c.textContent; c.style.setProperty('display', ${JSON.stringify(names)}.some(n => t.includes(n)) && !/Odoo API (API Key)|^s*BrightLeaf /.test(t) ? '' : 'none', 'important'); })`;
(async () => {
  const b = await connect(); const n = await b.contexts()[0].newPage();
  const MASK = `(() => { const setV = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    document.querySelectorAll('input').forEach((i) => { if (!i.value) return; if (i.value === ${JSON.stringify(env.ODOO_USER)}) setV.call(i, 'sarah.mitchell@brightleafsupplies.com');
      else if ([${JSON.stringify(KEY)}, ${JSON.stringify(env.ODOO_API_KEY)}].includes(i.value)) setV.call(i, '${DOTS}'); }); })()`;
  const nshot = async (name: string, t: Record<string, string>) => { await n.evaluate(MASK); return shot(n, name, t); };
  await n.goto(`${N8N}/home/credentials`); await n.waitForTimeout(5000); await clean(n);
  const listNames = ['Odoo – BrightLeaf', 'Anthropic – BrightLeaf', 'Gmail – BrightLeaf', 'Google Sheets – BrightLeaf'];
  const exists = await n.evaluate((nm) => [...document.querySelectorAll('[data-test-id="resources-list-item"]')].some((c) => c.textContent!.includes(nm)), NAME);
  if (exists) { console.log(NAME, 'already exists, stopping'); await n.close(); process.exit(0); }
  if (P === 's1') {
    await n.evaluate(SHOW(listNames));
    await shot(n, 's1_n8n_creds', {odoo: `js:[...document.querySelectorAll('[data-test-id="resources-list-item"]')].find(c => /Odoo – BrightLeaf/.test(c.textContent) && c.style.display !== 'none')`});
    // open the Video 5 credential just to show it uses the admin login (closed without saving)
    await n.locator('[data-test-id="resources-list-item"]:visible').filter({hasText: 'Odoo – BrightLeaf'}).first().click(); await n.waitForTimeout(3000); await clean(n);
    const F0 = (k: string) => `[data-test-id="parameter-input-${k}"]`;
    await nshot('s1_n8n_admincred', {user: F0('username'), pass: F0('password'), name: '[data-test-id="credential-name"]'});
    await n.click('[data-test-id="dialog-close-button"]').catch(() => n.keyboard.press('Escape')); await n.waitForTimeout(1200);
  }
  await n.getByRole('button', {name: 'Create credential'}).first().click(); await n.waitForTimeout(1500);
  await n.locator('[data-test-id="new-credential-type-select"] input').first().type('Odoo', {delay: 60}); await n.waitForTimeout(1500); await clean(n);
  await shot(n, `${P}_n8n_search`, {select: '[data-test-id="new-credential-type-select"]', option: `js:[...document.querySelectorAll('.el-select-dropdown__item, [role=option]')].find(e => e.getBoundingClientRect().width > 0 && e.textContent.trim() === 'Odoo API')`});
  await n.locator('.el-select-dropdown__item, [role=option]').filter({hasText: /^Odoo API$/}).first().click(); await n.waitForTimeout(800);
  await n.click('[data-test-id="new-credential-type-button"]'); await n.waitForTimeout(2500); await clean(n);
  const F = (k: string) => `[data-test-id="parameter-input-${k}"]`;
  const R = {url: F('url'), user: F('username'), pass: F('password'), db: F('db'), name: '[data-test-id="credential-name"]', save: '[data-test-id="credential-save-button"]'};
  await nshot(`${P}_n8n_form`, R);
  const fill = async (k: string, v: string) => { const i = n.locator(`${F(k)} input`).first(); await i.click(); await n.keyboard.press('Control+A'); await n.keyboard.insertText(v); await n.waitForTimeout(400); };
  await fill('url', URL); await fill('username', env.STOCKY_BOT_LOGIN); await clean(n); await nshot(`${P}_n8n_f_user`, R);
  await fill('password', KEY); await clean(n); await nshot(`${P}_n8n_f_pass`, R);
  await fill('db', DB); await clean(n); await nshot(`${P}_n8n_f_db`, R);
  await n.click('[data-test-id="credential-name"] [data-test-id="inline-edit-preview"]'); await n.waitForTimeout(400);
  await n.keyboard.press('Control+A'); await n.keyboard.type(NAME, {delay: 30}); await n.keyboard.press('Enter'); await n.waitForTimeout(500); await clean(n);
  await nshot(`${P}_n8n_named`, R);
  await n.click(R.save); await n.waitForTimeout(8000); await clean(n);
  const res = await n.evaluate(() => (document.body.innerText.match(/Connection tested successfully|Couldn.t connect[^\n]*/i) || ['?'])[0]);
  console.log('test:', res);
  await nshot(`${P}_n8n_saved`, {...R, banner: `js:[...document.querySelectorAll('*')].filter(e => e.children.length <= 1 && /Connection tested successfully|Couldn.t connect/.test(e.textContent)).sort((a, b) => a.textContent.length - b.textContent.length)[0]`});
  await n.click('[data-test-id="dialog-close-button"]').catch(() => n.keyboard.press('Escape')); await n.waitForTimeout(1500);
  await n.reload(); await n.waitForTimeout(4500); await clean(n);
  await n.evaluate(SHOW([...listNames, NAME, 'Odoo – Stocky Bot']));
  await shot(n, `${P}_n8n_cabinet`, {bot: `js:[...document.querySelectorAll('[data-test-id="resources-list-item"]')].find(c => c.textContent.includes(${JSON.stringify(NAME)}))`});
  await n.close(); process.exit(0);
})();
