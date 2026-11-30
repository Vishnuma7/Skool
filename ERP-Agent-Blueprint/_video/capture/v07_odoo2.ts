// RFQ list filtered to Source Document "Stocky" (P00005 is someone else's), and the oil RFQ with the Other Info tab (Source Document).
import {connect} from './cdp';
import {prep, shot, byText} from './snap';
const BASE = 'https://brightleaf-supplies.odoo.com/odoo';
(async () => {
  const b = await connect();
  const p = b.contexts()[0].pages().find((x) => x.url().includes('odoo.com/odoo'))!;
  await p.bringToFront();
  const peek = (n: string) => p.screenshot({path: `work/v07/peek_${n}.png`, scale: 'css'});
  await p.goto(`${BASE}/purchase`, {waitUntil: 'domcontentloaded'});
  await p.getByText('P00001', {exact: true}).first().waitFor({timeout: 90000}); await prep(p); await p.waitForTimeout(2000);
  const s = p.locator('.o_searchview_input').first();
  await s.click(); await s.type('Stocky', {delay: 80}); await p.waitForTimeout(2500);
  await p.locator('.o_searchview_autocomplete').getByText('Source', {exact: true}).first().click();
  await p.waitForTimeout(3000); await p.mouse.move(1500, 1000);
  await shot(p, 'o_rfqs', {r1: byText('P00001', 'td'), r2: byText('P00002', 'td'), r3: byText('P00003', 'td'), filter: '.o_searchview_facet'});
  await peek('o_rfqs');
  await p.getByText('P00001', {exact: true}).first().click();
  await p.getByText('Hydraulic Oil', {exact: false}).first().waitFor({timeout: 60000}); await p.waitForTimeout(2000);
  await p.mouse.move(1500, 1000);
  await shot(p, 'o_rfq_oil', {confirm: byText('Confirm Order', 'button'), line: byText('Hydraulic Oil 20L', 'td, span, div'), vendor: byText('Gulf Lubricants', '.o_field_widget *, a, span'), status: byText('RFQ', 'button, span')});
  await p.getByText('Other Info', {exact: true}).first().click(); await p.waitForTimeout(1500); await p.mouse.move(1500, 1000);
  await shot(p, 'o_rfq_other', {source: byText('Stocky – approved by email', 'input, span, div'), confirm: byText('Confirm Order', 'button')});
  await peek('o_rfq_other');
  process.exit(0);
})();
