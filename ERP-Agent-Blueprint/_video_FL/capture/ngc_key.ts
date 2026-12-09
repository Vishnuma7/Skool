// Fill the open "Generate Personal Key" modal (name eye-contact, service NGC Catalog), generate,
// and append the key to .env as NGC_CLI_API_KEY. The key is never printed.
import {connect} from './cdp';
import * as fs from 'fs';
(async () => {
  const b = await connect();
  const p = b.contexts()[0].pages().find((x) => /ngc\.nvidia\.com/.test(x.url()))!;
  await p.locator('input[placeholder="Name this key"]').fill('eye-contact');
  const opt = p.locator(':not(option):not(select) >> text="NGC Catalog" >> visible=true').first();
  if (!(await opt.isVisible().catch(() => false))) { await p.locator('button:has-text("Select item(s)")').first().click(); await p.waitForTimeout(1000); }
  await opt.click();
  await p.keyboard.press('Escape').catch(() => {});
  await p.waitForTimeout(800);
  const dlg = p.locator('[role=dialog]').last();
  await p.locator('button:has-text("Generate Personal Key")').last().click();
  let key = '';
  for (let i = 0; i < 20 && !key; i++) {
    await p.waitForTimeout(1000);
    key = await p.evaluate(() => {
      const m = (document.body.innerText.match(/nvapi-[A-Za-z0-9_\-]{20,}/) ||
        [...document.querySelectorAll('input')].map((e) => (e as HTMLInputElement).value).join(' ').match(/nvapi-[A-Za-z0-9_\-]{20,}/));
      return m ? m[0] : '';
    });
  }
  if (!key) { console.log('KEY NOT FOUND'); console.log((await p.evaluate(() => document.body.innerText)).slice(-800)); process.exit(1); }
  const env = fs.readFileSync('.env', 'utf8').replace(/^NGC_CLI_API_KEY=.*\n?/m, '');
  fs.writeFileSync('.env', env.replace(/\n?$/, '\n') + `NGC_CLI_API_KEY=${key}\n`);
  console.log('saved key to .env (length', key.length + ')');
  process.exit(0);
})();
