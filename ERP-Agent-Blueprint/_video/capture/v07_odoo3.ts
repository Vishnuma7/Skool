import {connect} from './cdp';
(async () => {
  const b = await connect(); const p = b.contexts()[0].pages().find((x) => x.url().includes('odoo.com/odoo'))!;
  await p.goto('https://brightleaf-supplies.odoo.com/odoo/purchase', {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(8000);
  const s = p.locator('.o_searchview_input').first(); await s.click(); await s.type('Stocky', {delay: 80}); await p.waitForTimeout(2500);
  console.log(await p.evaluate(`[...document.querySelectorAll('.o_searchview_autocomplete *, [role=menuitem], .dropdown-item')].filter(e=>e.children.length===0 && e.textContent.trim()).map(e => e.className + ' :: ' + e.textContent.trim()).slice(0,30).join('\\n')`));
  process.exit(0);
})();
