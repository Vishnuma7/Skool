// Step 1a: create the real "Stocky Bot" Odoo user (Role User, Purchase User, Inventory User), capturing each state.
import fs from 'fs';
import {page, ODOO, clean, shot} from './v10_lib';
import {byText} from './snap';
const ENV = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
(async () => {
  const {b, p} = await page('odoo.com');
  const go = async (u: string) => { await p.goto(u, {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(3500); await clean(p); };
  if (p.url().includes('/new')) { await p.locator('.o_form_button_cancel').first().click().catch(() => {}); await p.waitForTimeout(1500); }
  // existing bot? stop rather than duplicate
  const exists = await p.evaluate(async () => {
    const r = await fetch('/web/dataset/call_kw', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({jsonrpc: '2.0', params: {model: 'res.users', method: 'search_count', args: [[['login', '=', 'stocky.bot@brightleaf.example']]], kwargs: {context: {active_test: false}}}})});
    return (await r.json()).result;
  });
  if (exists) { console.log('Stocky Bot already exists, stopping'); await b.close(); return; }
  await go(`${ODOO}/odoo`); await shot(p, 's1_home', {avatar: '.o_user_menu', settings: byText('Settings', '.o_app')});
  await go(`${ODOO}/odoo/action-base.action_res_users`); await shot(p, 's1_users', {new: '.o_list_button_add', row: '.o_data_row'});
  await p.click('.o_list_button_add'); await p.waitForTimeout(2500); await clean(p);
  await shot(p, 's1_new', {name: '#name_0, [name=name] input, [name=name] textarea', login: '[name=login] input'});
  await p.locator('[name=name] input, [name=name] textarea').first().fill('Stocky Bot');
  await p.locator('[name=login] input').fill(ENV.STOCKY_BOT_LOGIN); await p.waitForTimeout(600); await clean(p);
  await shot(p, 's1_named', {name: '[name=name]', login: '[name=login] input', tab: byText('Access Rights', '.nav-link')});
  const role = p.getByLabel('User', {exact: true});
  await shot(p, 's1_rights0', {roleUser: 'js:[...document.querySelectorAll("label")].find(l=>l.textContent.trim()==="User")'});
  await role.check(); await p.waitForTimeout(800);
  const pick = async (label: string, opt: string) => {
    const id = await p.locator(`label:text-is("${label}")`).first().getAttribute('for');
    await p.locator(`#${id}`).click(); await p.waitForTimeout(500);
    await p.locator('.o_select_menu_item, .dropdown-item').filter({hasText: new RegExp(`^${opt}$`)}).first().click(); await p.waitForTimeout(600);
    return `#${id}`;
  };
  const sel = (l: string) => `js:(() => { const x = [...document.querySelectorAll('label')].find(x => x.textContent.trim() === "${l}"); const i = x && document.getElementById(x.getAttribute('for')); return i ? i.closest('.o_field_widget') || i : null; })()`;
  await pick('Purchase', 'User'); await pick('Inventory', 'User'); await clean(p);
  const T = {roleUser: 'js:[...document.querySelectorAll("label")].find(l=>l.textContent.trim()==="User")',
    purchase: sel('Purchase'), inventory: sel('Inventory'), sales: sel('Sales'), accounting: sel('Accounting'), employees: sel('Employees'),
    save: '.o_form_button_save'};
  await shot(p, 's1_rights', T);
  await p.evaluate(() => window.scrollTo(0, 99999)); await p.waitForTimeout(600); await clean(p);
  await shot(p, 's1_rights_low', T);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.click('.o_form_button_save'); await p.waitForTimeout(3000); await clean(p);
  await shot(p, 's1_saved', {gear: '.o_cp_action_menus button, .o_cp_action_menus .dropdown-toggle', name: '[name=name]'});
  console.log('saved user url', p.url());
  await b.close();
})();
