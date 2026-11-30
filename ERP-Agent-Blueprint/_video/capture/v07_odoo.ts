// Odoo screens for Video 07: Contacts list, Global Lift Parts (id in URL), RFQ list, RFQ form (oil) with Source + Confirm Order.
import {connect} from './cdp';
import {prep, shot, byText} from './snap';
import fs from 'fs';
const BASE = 'https://brightleaf-supplies.odoo.com/odoo';
(async () => {
  const b = await connect();
  const ctx = b.contexts()[0];
  let p = ctx.pages().find((x) => x.url().includes('odoo.com/odoo'));
  if (!p) p = await ctx.newPage();
  await p.bringToFront();
  const go = async (url: string, wait: string) => {
    await p!.goto(url, {waitUntil: 'domcontentloaded'});
    await p!.getByText(wait, {exact: false}).first().waitFor({timeout: 90000});
    await prep(p!); await p!.waitForTimeout(2500); await p!.mouse.move(1500, 1000);
  };
  const peek = (n: string) => p!.screenshot({path: `work/v07/peek_${n}.png`, scale: 'css'});
  await go(`${BASE}/contacts`, 'Global Lift Parts');
  await shot(p, 'o_contacts', {glp: byText('Global Lift Parts', '.o_kanban_record *, td, span')}); await peek('o_contacts');
  await go(`${BASE}/contacts/12`, 'Global Lift Parts');
  await shot(p, 'o_glp', {title: byText('Global Lift Parts', 'input, h1, span, div')}); await peek('o_glp');
  console.log('glp url', p.url());
  await go(`${BASE}/action-purchase.purchase_rfq`, 'P00001');
  await shot(p, 'o_rfqs', {r1: byText('P00001', 'td'), r2: byText('P00002', 'td'), r3: byText('P00003', 'td')}); await peek('o_rfqs');
  console.log('rfq url', p.url());
  const id = 13; // P00001 = Gulf Lubricants (hydraulic oil)
  await go(`${BASE}/action-purchase.purchase_rfq/${id}`, 'Hydraulic Oil');
  await shot(p, 'o_rfq_oil', {confirm: byText('Confirm Order', 'button'), source: byText('Source', 'label, div'), vendor: byText('Gulf Lubricants', 'div, span, a, input'), line: byText('Hydraulic Oil 20L', 'td, span, div')});
  await peek('o_rfq_oil');
  fs.writeFileSync('work/v07/odoo_urls.txt', p.url());
  process.exit(0);
})();
