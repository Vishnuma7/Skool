// Free lesson v3 review: re-capture "zoomed in" pages. Viewport 1280x720 at DPR 3 = the same 3840x2160 image,
// with everything 1.5x larger than the 1920x1080 @2x captures. Rects in the .json are in 1280-px CSS space.
// Usage: npx tsx capture/fl_recap_v3.ts [meteo|sheet|done]...
import {connect} from './cdp';
import {emulate, prep, shot} from './snap';
import {GMASK} from './fl_cap_sheet';
import * as fs from 'fs';

const want = new Set(process.argv.slice(2).length ? process.argv.slice(2) : ['meteo', 'sheet', 'done']);
const LOG_ID = fs.readFileSync('work/sheet_id.txt', 'utf8').trim();
const zoom = async (p: any) => { await prep(p); await emulate(p, 1280, 720, 3); await p.waitForTimeout(1200); };

(async () => {
  const b = await connect(); const ctx = b.contexts()[0];
  if (want.has('meteo')) {
    const q = ctx.pages().find((x) => x.url().includes('open-meteo.com')) ?? await ctx.newPage();
    await q.bringToFront();
    await q.goto('https://api.open-meteo.com/v1/forecast?latitude=22.54&longitude=114.06&current=temperature_2m,precipitation');
    await q.waitForTimeout(2000);
    // Chrome's "Pretty print": same monospace JSON, one field per line
    await q.evaluate(`(() => { const raw = [...document.querySelectorAll('pre')].map(p => p.textContent).find(t => t.trim().startsWith('{'));
      const pre = document.createElement('pre'); pre.id = 'pp'; pre.style.cssText = 'margin:0;padding:8px;font:13px/1.5 monospace;white-space:pre-wrap;word-break:break-word';
      pre.textContent = JSON.stringify(JSON.parse(raw), null, 2); document.body.innerHTML = ''; document.body.appendChild(pre); })()`);
    await zoom(q); await q.mouse.move(1279, 719);
    const line = (k: string) => `js:(() => { const pre = document.getElementById('pp'); const r = document.createRange(); const i = pre.textContent.lastIndexOf(${JSON.stringify(k)});
      const tn = pre.firstChild; r.setStart(tn, i); r.setEnd(tn, pre.textContent.indexOf('\\n', i) > 0 ? pre.textContent.indexOf('\\n', i) : pre.textContent.length); return {getBoundingClientRect: () => r.getBoundingClientRect()}; })()`;
    await shot(q, 'd2_meteo', {body: '#pp', lat: line('"latitude"'), lon: line('"longitude"'), current: line('"current":'), temp: line('"temperature_2m"'), rain: line('"precipitation"')});
  }
  if (want.has('sheet')) {
    const s = ctx.pages().find((x) => x.url().includes(LOG_ID)) ?? await ctx.newPage();
    await s.bringToFront();
    await s.goto(`https://docs.google.com/spreadsheets/d/${LOG_ID}/edit`); await s.waitForTimeout(7000);
    await zoom(s);
    await s.click('#t-name-box'); await s.keyboard.type('A12'); await s.keyboard.press('Enter'); await s.waitForTimeout(700);
    await s.evaluate(GMASK); await s.mouse.move(1100, 560); await s.waitForTimeout(600);
    await shot(s, 'k_sheet_after', {title: '.docs-title-input, #docs-title-input-label-inner', grid: '#waffle-grid-container'});
  }
  if (want.has('done')) {
    const n = ctx.pages().find((x) => x.url().includes('/executions/35')) ?? await ctx.newPage();
    await n.bringToFront();
    await n.goto('https://brightleaf.app.n8n.cloud/workflow/7p3GZxn6qwA3lOx0/executions/35'); await n.waitForTimeout(6000);
    await zoom(n); await n.waitForTimeout(1500);
    for (const f of n.frames()) await f.locator('[data-test-id=zoom-to-fit]').first().click({timeout: 3000}).catch(() => {});
    await n.waitForTimeout(1500);
    await n.getByRole('button', {name: 'Got it'}).first().click({timeout: 3000}).catch(() => {}); await n.waitForTimeout(800);
    await n.mouse.move(1250, 560);
    await shot(n, 'k_done_z', {});
  }
  process.exit(0);
})();
