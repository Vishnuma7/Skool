// Free lesson: create the Google Sheet "Stocky Decision Log" (tab "Log") with 6 sample rows, in the capture Chrome's Google account.
import {connect} from './cdp';
import * as fs from 'fs';

const ROWS = [
  ['Date', 'SKU', 'Product', 'Action', 'Supplier', 'Qty', 'Approved By'],
  ['2026-11-19', 'BL-1008', 'LED Warehouse Light 150W', 'PO drafted', 'Shenzhen BrightTech', '30', 'Sarah Mitchell'],
  ['2026-11-20', 'BL-1003', 'Stretch Wrap Film 500mm', 'PO drafted', 'PackRight Industries', '200', 'Sarah Mitchell'],
  ['2026-11-23', 'BL-1010', 'Forklift Battery Water Kit', 'Low-stock alert', 'Global Lift Parts', '20', '-'],
  ['2026-11-24', 'BL-1001', 'Steel Hex Bolts M10 (box of 100)', 'PO drafted', 'Apex Fasteners', '80', 'Sarah Mitchell'],
  ['2026-11-25', 'BL-1009', 'Nylon Cable Ties (pack of 500)', 'PO rejected (enough stock)', 'Apex Fasteners', '150', 'Sarah Mitchell'],
  ['2026-11-26', 'BL-1006', 'Packing Tape 48mm (roll)', 'PO drafted', 'PackRight Industries', '1000', 'Sarah Mitchell'],
];

(async () => {
  const b = await connect();
  const ctx = b.contexts()[0];
  const p = await ctx.newPage();
  await p.bringToFront();
  await p.goto('https://docs.google.com/spreadsheets/create', {waitUntil: 'domcontentloaded'});
  await p.waitForURL(/spreadsheets\/d\//, {timeout: 30000});
  await p.waitForTimeout(5000);
  const url = p.url();
  const id = url.match(/\/d\/([^/]+)/)![1];
  // title
  await p.click('input.docs-title-input', {timeout: 10000}).catch(async () => { await p.click('#docs-title-input-label-inner'); });
  await p.keyboard.press('Control+A');
  await p.keyboard.type('Stocky Decision Log');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(1000);
  // click A1 via the name box, then type rows (Tab between cells, Enter = next row back to column A)
  await p.click('#t-name-box');
  await p.keyboard.type('A1');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(500);
  for (const r of ROWS) {
    for (let i = 0; i < r.length; i++) {
      await p.keyboard.type(r[i]);
      await p.keyboard.press(i === r.length - 1 ? 'Enter' : 'Tab');
    }
  }
  await p.waitForTimeout(1500);
  // rename the tab to "Log": double-click the sheet tab
  await p.dblclick('.docs-sheet-tab-name', {timeout: 10000});
  await p.keyboard.press('Control+A');
  await p.keyboard.type('Log');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(1000);
  // bold header row
  await p.click('#t-name-box');
  await p.keyboard.type('A1:G1');
  await p.keyboard.press('Enter');
  await p.keyboard.press('Control+B');
  await p.waitForTimeout(2500);
  fs.writeFileSync('work/sheet_id.txt', id);
  console.log('sheet', id);
  await p.screenshot({path: 'work/recon/sheet_made.png'});
  process.exit(0);
})();
