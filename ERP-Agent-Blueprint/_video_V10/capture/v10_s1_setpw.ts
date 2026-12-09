// Set Stocky Bot's password (user 5) from the admin session via Odoo's data API (password from .env, never printed).
import fs from 'fs';
import {page, ODOO} from './v10_lib';
const ENV = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
(async () => {
  const {b, p} = await page('odoo.com');
  await p.goto(`${ODOO}/odoo/users/5`, {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(4000);
  const r = await p.evaluate(async (pw) => {
    const r = await fetch('/web/dataset/call_kw', {method: 'POST', headers: {'content-type': 'application/json'},
      body: JSON.stringify({jsonrpc: '2.0', params: {model: 'res.users', method: 'write', args: [[5], {password: pw}], kwargs: {}}})});
    const j = await r.json(); return j.error ? 'ERROR ' + (j.error.data?.message || j.error.message) : 'ok ' + j.result;
  }, ENV.STOCKY_BOT_PASSWORD);
  console.log(r);
  await b.close();
})();
