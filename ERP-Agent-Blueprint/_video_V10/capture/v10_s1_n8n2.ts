// Step 1f (cont.): reopen the new bot credential, Save (re-runs the connection test), capture the result + the cabinet.
import fs from 'fs';
import {connect} from './cdp';
import {N8N} from './v10_lib';
import {clean, shot} from './v05_lib';
const env = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const NAME = process.env.CRED_NAME ?? 'Odoo – Stocky Bot (LIVE)'; const P = process.env.PREFIX ?? 's1';
const KEEP = ['Odoo – BrightLeaf', 'Anthropic – BrightLeaf', 'Gmail – BrightLeaf', 'Google Sheets – BrightLeaf', 'Odoo – Stocky Bot'];
const show = (names: string[]) => document.querySelectorAll('[data-test-id="resources-list-item"]').forEach((c) => {
  const t = c.textContent || ''; (c as HTMLElement).style.setProperty('display', names.some((n) => t.includes(n)) && !t.includes('(API Key)') && !/^\s*BrightLeaf /.test(t) ? '' : 'none', 'important'); });
(async () => {
  const b = await connect(); const n = await b.contexts()[0].newPage();
  await n.goto(`${N8N}/home/credentials`); await n.waitForTimeout(5000); await clean(n);
  await n.locator('[data-test-id="resources-list-item"]').filter({hasText: NAME}).first().click(); await n.waitForTimeout(3000);
  const F = (k: string) => `[data-test-id="parameter-input-${k}"]`;
  const R = {url: F('url'), user: F('username'), pass: F('password'), db: F('db'), name: '[data-test-id="credential-name"]', save: '[data-test-id="credential-save-button"]'};
  await n.click(R.save).catch(() => {}); await n.waitForTimeout(8000); await clean(n);
  const res = await n.evaluate(() => (document.body.innerText.match(/Connection tested successfully|Couldn.t connect[^\n]*/i) || ['?'])[0]);
  console.log('test:', res);
  await n.evaluate((k) => { document.querySelectorAll('input').forEach((i) => { if (i.value === k) i.value = '••••••••••••••••••••••••'; }); }, env[process.env.KEY_VAR ?? 'STOCKY_BOT_KEY_LIVE']);
  await shot(n, `${P}_n8n_saved`, {...R, banner: `js:[...document.querySelectorAll('*')].filter(e => e.children.length <= 1 && /Connection tested successfully|Couldn.t connect/.test(e.textContent)).sort((a, b) => a.textContent.length - b.textContent.length)[0]`});
  await n.click('[data-test-id="dialog-close-button"]').catch(() => n.keyboard.press('Escape')); await n.waitForTimeout(1500);
  await n.reload(); await n.waitForTimeout(4500); await clean(n);
  await n.evaluate(show, KEEP);
  await shot(n, `${P}_n8n_cabinet`, {bot: `js:[...document.querySelectorAll('[data-test-id="resources-list-item"]')].find(c => c.textContent.includes(${JSON.stringify(NAME)}))`});
  await n.close(); process.exit(0);
})();
