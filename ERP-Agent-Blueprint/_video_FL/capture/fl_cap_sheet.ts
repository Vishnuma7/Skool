// Free lesson · Google Sheets captures: "Stocky Decision Log" (door 3; again after the demo with `after`) and the
// ERP Time Drain Calculator (read only, never edited). The Google account picture is replaced by a plain "S" badge.
// Usage: npx tsx capture/fl_cap_sheet.ts [after]
import {connect} from './cdp';
import {prep} from './snap';
import {shot} from './v05_lib';
import * as fs from 'fs';

export const GMASK = `(() => {
  const svg = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><circle cx="32" cy="32" r="32" fill="#0B8043"/><text x="32" y="43" font-family="Arial" font-size="30" fill="#fff" text-anchor="middle">S</text></svg>');
  document.querySelectorAll('a[aria-label*="Google Account"] img, img.gb_P, img.gbii, header img[src*="googleusercontent"], img[src*="googleusercontent.com/a"]').forEach((i) => { const r = i.getBoundingClientRect(); i.style.width = r.width + "px"; i.style.height = r.height + "px"; i.src = svg; i.srcset = ""; });
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) if (/adithyan|experidium/i.test(n.textContent)) n.textContent = n.textContent.replace(/[\\w.+-]*@experidium\\.com/gi, 'sarah.mitchell@brightleafsupplies.com').replace(/Adithyan( P B)?/g, 'Sarah Mitchell').replace(/Experidium/g, 'BrightLeaf');
})()`;

const AFTER = process.argv[2] === 'after';
const LOG_ID = fs.readFileSync('work/sheet_id.txt', 'utf8').trim();
const CALC_ID = '1CPoxfpOKP8EVM_LPkjXUjpwow6-8yiyf';

if (require.main === module) (async () => {
  const b = await connect(); const ctx = b.contexts()[0];
  const s = ctx.pages().find((x) => x.url().includes(LOG_ID)) ?? await ctx.newPage();
  await s.bringToFront();
  await s.goto(`https://docs.google.com/spreadsheets/d/${LOG_ID}/edit`); await s.waitForTimeout(7000);
  await prep(s); await s.waitForTimeout(800);
  await s.click('#t-name-box'); await s.keyboard.type(AFTER ? 'A8' : 'A8'); await s.keyboard.press('Enter'); await s.waitForTimeout(600);
  if (AFTER) { await s.click('#t-name-box'); await s.keyboard.type('A9'); await s.keyboard.press('Enter'); await s.waitForTimeout(600); }
  await s.evaluate(GMASK); await s.mouse.move(1900, 1000); await s.waitForTimeout(500);
  await shot(s, AFTER ? 'k_sheet_after' : 'd3_sheet', {title: '.docs-title-input, #docs-title-input-label-inner', grid: '#waffle-grid-container'});
  if (AFTER) process.exit(0);
  // the calculator (read only)
  const c = ctx.pages().find((x) => x.url().includes(CALC_ID)) ?? await ctx.newPage();
  await c.bringToFront();
  await c.goto(`https://docs.google.com/spreadsheets/d/${CALC_ID}/edit`); await c.waitForTimeout(8000);
  await prep(c); await c.waitForTimeout(800);
  await c.locator('.docs-sheet-tab-name', {hasText: 'Time Drain Calculator'}).first().click(); await c.waitForTimeout(2500);
  await c.evaluate(GMASK); await c.mouse.move(1900, 1000); await c.waitForTimeout(500);
  await shot(c, 'c1_calc', {title: '.docs-title-input, #docs-title-input-label-inner'});
  process.exit(0);
})();
