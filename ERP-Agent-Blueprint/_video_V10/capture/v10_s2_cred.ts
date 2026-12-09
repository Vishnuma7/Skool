// Step 2 rotation, n8n side: put the NEW bot key into "Odoo – Stocky Bot (LIVE)", Save (re-tests), capture.
import fs from 'fs';
import {connect} from './cdp';
import {N8N} from './v10_lib';
import {clean, shot} from './v05_lib';
const env = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const NAME = 'Odoo – Stocky Bot (LIVE)';
const DOTS = '••••••••••••••••••••••••';
(async () => {
  const b = await connect(); const n = await b.contexts()[0].newPage();
  const mask = () => n.evaluate((ks) => { document.querySelectorAll('input').forEach((i) => { if (ks.includes(i.value)) i.value = '••••••••••••••••••••••••'; }); }, [env.STOCKY_BOT_KEY_LIVE, env.STOCKY_BOT_KEY_ROT]);
  await n.goto(`${N8N}/home/credentials`); await n.waitForTimeout(5000); await clean(n);
  await n.locator('[data-test-id="resources-list-item"]').filter({hasText: NAME}).first().click(); await n.waitForTimeout(3000); await clean(n);
  const F = (k: string) => `[data-test-id="parameter-input-${k}"]`;
  const R = {user: F('username'), pass: F('password'), name: '[data-test-id="credential-name"]', save: '[data-test-id="credential-save-button"]'};
  await mask(); await shot(n, 's2_cred_open', R);
  const i = n.locator(`${F('password')} input`).first(); await i.click(); await n.keyboard.press('Control+A'); await n.keyboard.insertText(env.STOCKY_BOT_KEY_ROT); await n.waitForTimeout(400);
  await clean(n); await mask(); await shot(n, 's2_cred_pasted', R);
  await n.click(R.save); await n.waitForTimeout(8000); await clean(n);
  console.log('test:', await n.evaluate(() => (document.body.innerText.match(/Connection tested successfully|Couldn.t connect[^\n]*/i) || ['?'])[0]));
  await mask(); await shot(n, 's2_cred_saved', {...R, banner: `js:[...document.querySelectorAll('*')].filter(e => e.children.length <= 1 && /Connection tested successfully/.test(e.textContent)).sort((a, b) => a.textContent.length - b.textContent.length)[0]`});
  await n.click('[data-test-id="dialog-close-button"]').catch(() => n.keyboard.press('Escape'));
  await n.close(); process.exit(0);
})();
