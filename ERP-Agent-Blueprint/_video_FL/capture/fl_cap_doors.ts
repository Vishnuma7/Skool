// Free lesson · 3 doors: Odoo product list (door 1), Open-Meteo API link (door 2). Sheet captures are in fl_cap_sheet.ts.
import {connect} from './cdp';
import {prep} from './snap';
import {shot} from './v05_lib';
import {BASE, OMASK, odooPage} from './v05_odoo_a';

(async () => {
  // door 1: Odoo Inventory > Products, list view
  const p = await odooPage(); await p.bringToFront();
  const settle = async (ms = 1500) => { await p.waitForTimeout(ms); await prep(p); await p.evaluate(OMASK); await p.mouse.move(1919, 1079); };
  await p.goto(`${BASE}/odoo/action-stock.product_template_action_product?view_type=list`);
  await p.waitForSelector('.o_list_view, .o_list_renderer', {timeout: 30000}); await settle(2500);
  const cols = await p.evaluate(`[...document.querySelectorAll('.o_list_renderer thead th')].map(t => t.textContent.trim()).filter(Boolean).join(' | ')`);
  console.log('columns:', cols);
  await shot(p, 'd1_products', {
    list: '.o_list_renderer table',
    onhand: `js:[...document.querySelectorAll('.o_list_renderer thead th')].find(t => /On Hand/.test(t.textContent))`,
    gloves: `js:[...document.querySelectorAll('.o_data_row')].find(r => /BL-1004/.test(r.textContent))`,
    wheels: `js:[...document.querySelectorAll('.o_data_row')].find(r => /BL-1005/.test(r.textContent))`,
    menu: `js:[...document.querySelectorAll('.o_menu_brand, .o_main_navbar .o_menu_brand')][0]`,
  });
  // door 2: the Open-Meteo link (Shenzhen)
  const b = await connect(); const ctx = b.contexts()[0];
  const q = ctx.pages().find((x) => x.url().includes('open-meteo.com')) ?? await ctx.newPage();
  await q.bringToFront();
  await q.goto('https://api.open-meteo.com/v1/forecast?latitude=22.54&longitude=114.06&current=temperature_2m,precipitation');
  await q.waitForTimeout(2500); await prep(q);
  await q.evaluate(`(() => { const c = document.querySelector('input[type=checkbox]'); if (c && !c.checked) c.click(); })()`); // "Pretty-print"
  await q.waitForTimeout(800); await q.mouse.move(1919, 1079);
  console.log('meteo:', (await q.evaluate('document.body.innerText')).slice(0, 400));
  await shot(q, 'd2_meteo', {
    body: 'pre',
    temp: `js:[...document.querySelectorAll('pre, span')].find(e => /"temperature_2m":\\s*[-0-9.]+/.test(e.textContent) && e.children.length === 0) || document.querySelector('pre')`,
  });
  process.exit(0);
})();
