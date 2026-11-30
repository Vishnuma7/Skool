// Create the new "BrightLeaf" Google Sheet for Video 07 (tabs Products, Suppliers, Supplier Map) in the capture Chrome.
import {connect, pageFor} from './cdp';
const PRODUCTS = [['SKU', 'Product', 'Unit'],
  ['BL-1001', 'Steel Hex Bolts M10 (box of 100)', 'box'], ['BL-1002', 'Corrugated Shipping Box 18x12x10', 'each'], ['BL-1003', 'Stretch Wrap Film 500mm', 'roll'],
  ['BL-1004', 'Industrial Safety Gloves (pair)', 'pair'], ['BL-1005', 'Pallet Jack Wheels (set)', 'set'], ['BL-1006', 'Packing Tape 48mm (roll)', 'roll'],
  ['BL-1007', 'Hydraulic Oil 20L', 'drum'], ['BL-1008', 'LED Warehouse Light 150W', 'each'], ['BL-1009', 'Nylon Cable Ties (pack of 500)', 'pack'], ['BL-1010', 'Forklift Battery Water Kit', 'kit']];
const SUPPLIERS = [['Supplier ID', 'Supplier', 'City', 'Lead time (days)'],
  ['SUP-001', 'Apex Fasteners', 'Cleveland, OH', '7'], ['SUP-002', 'PackRight Industries', 'Chicago, IL', '5'], ['SUP-003', 'SafeHands Co.', 'Toronto, ON', '10'],
  ['SUP-004', 'Global Lift Parts', 'Detroit, MI', '21'], ['SUP-005', 'Gulf Lubricants', 'Dubai, UAE', '14'], ['SUP-006', 'Shenzhen BrightTech', 'Shenzhen, CN', '28']];
// Odoo Vendor IDs are the REAL res.partner ids in brightleaf-supplies.odoo.com
const MAP = [['SKU', 'Supplier', 'Odoo Vendor ID'],
  ['BL-1001', 'Apex Fasteners', '9'], ['BL-1002', 'PackRight Industries', '10'], ['BL-1003', 'PackRight Industries', '10'], ['BL-1004', 'SafeHands Co.', '11'],
  ['BL-1005', 'Global Lift Parts', '12'], ['BL-1006', 'PackRight Industries', '10'], ['BL-1007', 'Gulf Lubricants', '14'], ['BL-1008', 'Shenzhen BrightTech', '13'],
  ['BL-1009', 'Apex Fasteners', '9'], ['BL-1010', 'Global Lift Parts', '12']];
const tsv = (rows: string[][]) => rows.map((r) => r.join('\t')).join('\n');

(async () => {
  const b = await connect();
  const ctx = b.contexts()[0];
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], {origin: 'https://docs.google.com'});
  const p = await pageFor(b, 'docs.google.com');
  await p.bringToFront();
  await p.goto('https://sheets.new', {waitUntil: 'domcontentloaded'});
  await p.waitForSelector('#t-name-box', {timeout: 60000});
  await p.waitForTimeout(4000);
  console.log('new sheet', p.url());
  // title
  const title = p.locator('input.docs-title-input');
  await title.click(); await p.keyboard.press('Meta+A'); await p.keyboard.type('BrightLeaf'); await p.keyboard.press('Enter');
  await p.waitForTimeout(1500);
  const paste = async (rows: string[][]) => {
    await p.locator('#t-name-box').click(); await p.keyboard.press('Meta+A'); await p.keyboard.type('A1'); await p.keyboard.press('Enter');
    await p.waitForTimeout(400);
    await p.evaluate((t) => navigator.clipboard.writeText(t), tsv(rows));
    await p.keyboard.press('Meta+V'); await p.waitForTimeout(1500);
    // bold header row
    await p.locator('#t-name-box').click(); await p.keyboard.press('Meta+A'); await p.keyboard.type('1:1'); await p.keyboard.press('Enter');
    await p.keyboard.press('Meta+B'); await p.waitForTimeout(400);
  };
  const renameActive = async (name: string) => {
    const tab = p.locator('.docs-sheet-active-tab .docs-sheet-tab-name');
    await tab.dblclick(); await p.waitForTimeout(500);
    await p.keyboard.press('Meta+A'); await p.keyboard.type(name); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  };
  await renameActive('Products'); await paste(PRODUCTS);
  for (const [name, rows] of [['Suppliers', SUPPLIERS], ['Supplier Map', MAP]] as const) {
    await p.locator('.docs-sheet-add-button').click(); await p.waitForTimeout(1500);
    await renameActive(name); await paste(rows as unknown as string[][]);
  }
  await p.locator('#t-name-box').click(); await p.keyboard.press('Meta+A'); await p.keyboard.type('A1'); await p.keyboard.press('Enter');
  await p.waitForTimeout(2000);
  console.log('done', p.url(), await p.title());
  await p.screenshot({path: 'work/v07/peek_sheet.png'});
  process.exit(0);
})();
