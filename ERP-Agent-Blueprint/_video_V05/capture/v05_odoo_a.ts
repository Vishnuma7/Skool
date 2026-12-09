// Video 5 · S6 part A: Odoo Preferences > Security > "Create API Key" → whatever Odoo asks next (password check / description).
// Masks the owner's real email; hides the Devices block and existing key cards (same as Video 3).
import {connect} from './cdp';
import {prep} from './snap';
import {shot} from './v05_lib';
export const BASE = 'https://brightleaf-supplies.odoo.com';
export const OMASK = `(() => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) if (/vishnuma967@gmail\\.com/.test(n.textContent)) n.textContent = n.textContent.replace(/vishnuma967@gmail\\.com/g, 'sarah.mitchell@brightleafsupplies.com');
  const setV = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  document.querySelectorAll('input').forEach((i) => { if (/vishnuma967/.test(i.value)) setV.call(i, 'sarah.mitchell@brightleafsupplies.com'); });
  const pane = document.querySelector('.modal .tab-pane.active');
  if (pane) for (const row of pane.children) {
    const label = ((row.querySelector('.o_form_label') || {}).textContent || '').trim();
    if (label === 'Devices') row.style.setProperty('display', 'none', 'important');
    if (label === 'API Keys') row.querySelectorAll('article.o_card_record').forEach((c) => c.style.setProperty('display', 'none', 'important'));
  }
})()`;
export const odooPage = async () => {
  const b = await connect(); const ctx = b.contexts()[0];
  return ctx.pages().find((x) => x.url().includes('brightleaf-supplies.odoo.com')) ?? (await ctx.newPage());
};
if (require.main === module) (async () => {
  const p = await odooPage();
  const settle = async (ms = 1500) => { await p.waitForTimeout(ms); await prep(p); await p.evaluate(OMASK); await p.mouse.move(1919, 1079); };
  await p.goto(`${BASE}/odoo/settings?debug=1`); await p.waitForSelector('.o_user_menu, .o_menu_systray', {timeout: 30000}); await settle(2500);
  await p.locator('.o_user_menu button, .o_user_menu .dropdown-toggle, .o_menu_systray .o_user_menu').first().click(); await p.waitForTimeout(900);
  await p.locator('.dropdown-item, .o-dropdown-item').filter({hasText: /My Profile|Preferences/}).first().click();
  await p.waitForSelector('.modal .nav-link', {timeout: 30000}); await p.waitForTimeout(1200);
  await p.locator('.modal .nav-link').filter({hasText: /^\s*(Account )?Security\s*$/}).first().click(); await settle(1500);
  await shot(p, 's6_security', {newKey: `js:[...document.querySelectorAll('.modal button')].find(b => /API Key/.test(b.textContent))`});
  await p.locator('.modal button').filter({hasText: /API Key/}).first().click(); await settle(2500);
  console.log('dialog titles:', await p.evaluate(`[...document.querySelectorAll('.modal .modal-title')].map(e => e.textContent.trim()).join(' | ')`));
  console.log('fields:', await p.evaluate(`[...document.querySelectorAll('.modal input, .modal select')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.type + ':' + (e.name || e.id)).join(' | ')`));
  await shot(p, 's6_next', {modal: `js:[...document.querySelectorAll('.modal .modal-content')].pop()`});
  process.exit(0);
})();
