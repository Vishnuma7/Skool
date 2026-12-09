// Video 5 · S6 part B: confirm password (browser-saved), describe + generate the Odoo key, then the n8n "Odoo API" credential:
// one deliberately wrong database name (red error), then the right one (green). The key stays in memory, masked in shots.
import fs from 'fs';
import {prep} from './snap';
import {clean, N8N, shot} from './v05_lib';
import {BASE, OMASK, odooPage} from './v05_odoo_a';
const env = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const DOTS = '••••••••••••••••••••••••••••••••••••••••';
(async () => {
  const p = await odooPage();
  const settle = async (ms = 1500) => { await p.waitForTimeout(ms); await prep(p); await p.evaluate(OMASK); await p.mouse.move(1919, 1079); };
  const lastModal = `js:[...document.querySelectorAll('.modal .modal-content')].pop()`;
  await settle(500);
  await p.goto(`${BASE}/odoo/settings?debug=1`); await p.waitForSelector('.o_user_menu, .o_menu_systray', {timeout: 30000}); await settle(2500);
  await p.locator('.o_user_menu button, .o_user_menu .dropdown-toggle, .o_menu_systray .o_user_menu').first().click(); await p.waitForTimeout(900);
  await p.locator('.dropdown-item, .o-dropdown-item').filter({hasText: /My Profile|Preferences/}).first().click();
  await p.waitForSelector('.modal .nav-link', {timeout: 30000}); await p.waitForTimeout(1200);
  await p.locator('.modal .nav-link').filter({hasText: /^\s*(Account )?Security\s*$/}).first().click(); await settle(1500);
  await shot(p, 's6_security', {newKey: `js:[...document.querySelectorAll('.modal button')].find(b => /API Key/.test(b.textContent))`});
  await p.locator('.modal button').filter({hasText: /API Key/}).first().click(); await settle(2500);
  if (await p.locator('.modal input[type=password]').count()) {
    await shot(p, 's6_password', {modal: lastModal, field: '.modal input[type=password]', confirm: `js:[...document.querySelectorAll('.modal button')].find(b => /Confirm Password/.test(b.textContent))`});
    await p.locator('.modal input[type=password]').first().click(); await p.waitForTimeout(400);
    await p.locator('.modal button').filter({hasText: 'Confirm Password'}).first().click(); await settle(2500);
  } else console.log('no password step this time (recent identity check) — keeping the earlier s6_password shot');
  await shot(p, 's6_describe', {modal: lastModal});
  await p.locator('.modal input[type=text]').first().fill('n8n Stocky');
  await settle(500);
  await p.locator('.modal').last().getByText('1 Year', {exact: true}).first().click(); await settle(800);
  const btn = (re: string) => `js:[...document.querySelectorAll('.modal button, .modal label, .modal span')].find(b => /${re}/.test(b.textContent.trim()))`;
  await shot(p, 's6_described', {modal: lastModal, name: '.modal input[type=text]', rpc: btn('^RPC$'), year: btn('^1 Year$'), create: btn('^Create Key$')});
  await p.locator('.modal button').filter({hasText: /^\s*Create Key\s*$/}).first().click(); await p.waitForTimeout(2500);
  console.log('after create, titles:', await p.evaluate(`[...document.querySelectorAll('.modal .modal-title')].map(e => e.textContent.trim()).join(' | ')`));
  const key: string = await p.evaluate(`(() => { const c = [...document.querySelectorAll('.modal code, .modal pre, .modal input, .modal span, .modal div')].map(e => (e.value || e.textContent || '').trim()).filter(t => /^[A-Za-z0-9_]{30,}$/.test(t) && !/\s/.test(t)); return c[0] || ''; })()`);
  console.log('odoo key read:', key ? `yes (${key.length} chars)` : 'NO');
  if (!key) { console.log('key not found: stopping without any screenshot'); process.exit(1); }
  await p.evaluate(`(() => { const k = ${JSON.stringify(key)}; const setV = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    document.querySelectorAll('.modal *').forEach((e) => { if (e.children.length === 0 && e.textContent.includes(k)) e.textContent = e.textContent.replace(k, ${JSON.stringify(DOTS)}); });
    document.querySelectorAll('.modal input').forEach((i) => { if (i.value === k) setV.call(i, ${JSON.stringify(DOTS)}); }); })()`);
  await settle(300);
  await shot(p, 's6_keyshown', {modal: lastModal, key: `js:[...document.querySelectorAll('.modal *')].filter(e => e.children.length === 0 && /••••/.test(e.textContent + (e.value || '')))[0]`});
  await p.locator('.modal button').filter({hasText: /Done|Close|Ok|Discard/i}).first().click().catch(() => p.keyboard.press('Escape'));
  await p.waitForTimeout(1500);

  // ---- n8n: Odoo API credential
  const n = await p.context().newPage();
  const MASKN = (vals: string[]) => `(() => { const setV = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    document.querySelectorAll('input').forEach((i) => { if (i.value && ${JSON.stringify(vals)}.includes(i.value)) setV.call(i, i.value.includes('@') ? 'sarah.mitchell@brightleafsupplies.com' : '${DOTS.slice(0, 24)}'); }); })()`;
  const nshot = async (name: string, t: Record<string, string>) => { await n.evaluate(MASKN([env.ODOO_USER, key])); return shot(n, name, t); };
  await n.goto(`${N8N}/home/credentials`); await n.waitForTimeout(4000); await clean(n);
  await n.getByRole('button', {name: 'Create credential'}).first().click(); await n.waitForTimeout(1500);
  await n.locator('[data-test-id="new-credential-type-select"] input').first().type('Odoo', {delay: 60}); await n.waitForTimeout(1500); await clean(n);
  const options = await n.evaluate(`[...document.querySelectorAll('.el-select-dropdown__item, [role=option]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.textContent.trim())`) as string[];
  console.log('n8n odoo options:', options.join(' | '));
  await shot(n, 's6_n8n_search', {select: '[data-test-id="new-credential-type-select"]', option: `js:[...document.querySelectorAll('.el-select-dropdown__item, [role=option]')].find(e => e.getBoundingClientRect().width > 0 && e.textContent.trim() === 'Odoo API')`});
  await n.locator('.el-select-dropdown__item, [role=option]').filter({hasText: /^Odoo API$/}).first().click(); await n.waitForTimeout(800);
  await n.click('[data-test-id="new-credential-type-button"]'); await n.waitForTimeout(2500); await clean(n);
  const fields = await n.evaluate(`[...document.querySelectorAll('[data-test-id^="parameter-input-"]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.getAttribute('data-test-id'))`) as string[];
  console.log('form fields:', fields.join(' | '));
  const F = (k: string) => `[data-test-id="parameter-input-${k}"]`;
  const R = {url: F('url'), user: F('username'), pass: F('password'), db: F('db'), name: '[data-test-id="credential-name"]', save: '[data-test-id="credential-save-button"]'};
  await nshot('s6_form', R);
  const fill = async (k: string, v: string) => { const i = n.locator(`${F(k)} input`).first(); await i.click(); await n.keyboard.press('Control+A'); await n.keyboard.insertText(v); await n.waitForTimeout(400); };
  await fill('url', env.ODOO_URL); await clean(n); await nshot('s6_f_url', R);
  await fill('username', env.ODOO_USER); await clean(n); await nshot('s6_f_user', R);
  await fill('password', key); await clean(n); await nshot('s6_f_pass', R);
  await fill('db', 'brightleaf'); await clean(n); await nshot('s6_f_dbwrong', R);   // typo on purpose
  await n.click('[data-test-id="credential-name"] [data-test-id="inline-edit-preview"]'); await n.waitForTimeout(400);
  await n.keyboard.press('Control+A'); await n.keyboard.type('Odoo – BrightLeaf', {delay: 40}); await n.keyboard.press('Enter'); await n.waitForTimeout(400);
  await n.click(R.save); await n.waitForTimeout(7000); await clean(n);
  console.log('wrong-db test:', await n.evaluate(`(document.body.innerText.match(/Connection tested successfully|Couldn.t connect[^\\n]*|[^\\n]*error[^\\n]*/i) || ['?'])[0].slice(0, 160)`));
  await nshot('s6_error', {...R, banner: `js:[...document.querySelectorAll('.el-dialog *')].filter(e => e.children.length <= 2 && /Couldn.t connect|error/i.test(e.textContent)).sort((a, b) => a.textContent.length - b.textContent.length)[0]`});
  await fill('db', env.ODOO_DB); await clean(n); await nshot('s6_f_dbright', R);
  await n.click(R.save); await n.waitForTimeout(7000); await clean(n);
  console.log('right-db test:', await n.evaluate(`(document.body.innerText.match(/Connection tested successfully|Couldn.t connect[^\\n]*/i) || ['?'])[0]`));
  await nshot('s6_saved', {...R, banner: `js:[...document.querySelectorAll('*')].filter(e => e.children.length <= 1 && /Connection tested successfully/.test(e.textContent)).sort((a, b) => a.textContent.length - b.textContent.length)[0]`});
  await n.click('[data-test-id="dialog-close-button"]').catch(() => n.keyboard.press('Escape')); await n.waitForTimeout(1500);
  await n.reload(); await n.waitForTimeout(4000); await clean(n);
  await n.evaluate(`document.querySelectorAll('[data-test-id="resources-list-item"]').forEach((c) => { if (!/Anthropic – BrightLeaf|Odoo – BrightLeaf/.test(c.textContent)) c.style.setProperty('display', 'none', 'important'); })`);
  await shot(n, 's6_cabinet', {
    anth: `js:[...document.querySelectorAll('[data-test-id="resources-list-item"]')].find(c => /Anthropic/.test(c.textContent))`,
    odoo: `js:[...document.querySelectorAll('[data-test-id="resources-list-item"]')].find(c => /Odoo – BrightLeaf/.test(c.textContent))`,
  });
  await n.close(); process.exit(0);
})();
