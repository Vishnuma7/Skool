// Shoot a URL in its own tab at 1920x1080 @2x. usage: npx tsx capture/v08_page.ts <shot> <url> [rectsSelector] [pretty] [scroll=Y]
import fs from 'fs';
import {connect} from './cdp';
(async () => {
  const [name, url, rsel, ...rest] = process.argv.slice(2);
  const b = await connect(); const ctx = b.contexts()[0];
  const p = ctx.pages().find((x) => x.url().startsWith('about:blank#v08')) ?? await ctx.newPage();
  const s = await ctx.newCDPSession(p);
  await s.send('Emulation.setDeviceMetricsOverride', {width: 1920, height: 1080, deviceScaleFactor: 2, mobile: false});
  await p.goto(url, {waitUntil: 'load'}); await p.waitForTimeout(1500);
  if (rest.includes('pretty')) { await p.mouse.click(96, 9); await p.waitForTimeout(800); }
  await p.addStyleTag({content: 'body{font-size:26px !important} pre{font-size:26px !important;line-height:1.35 !important}'}).catch(() => {});
  const findText = `(t) => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.textContent.indexOf(t); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + t.length); const b = r.getBoundingClientRect(); return {x: b.x, y: b.y + window.scrollY, w: b.width, h: b.height}; } } return null; }`;
  const ce = rest.find((r) => r.startsWith('center=')); if (ce) { const r: any = await p.evaluate(`(${findText})(${JSON.stringify(ce.slice(7))})`); if (r) await p.evaluate((y) => window.scrollTo(0, y), Math.max(0, r.y - 420)); await p.waitForTimeout(400); }
  const sc = rest.find((r) => r.startsWith('scroll=')); if (sc) { await p.evaluate((y) => window.scrollTo(0, y), Number(sc.slice(7))); await p.waitForTimeout(500); }
  await p.waitForTimeout(500);
  fs.mkdirSync('public/cap08', {recursive: true});
  await p.screenshot({path: `public/cap08/${name}.png`});
  if (rsel) {
    const rects = await p.evaluate((sel) => { const o: Record<string, any> = {}; document.querySelectorAll(sel).forEach((e, i) => { const r = e.getBoundingClientRect(); const k = (e as HTMLElement).dataset.k || (e as HTMLElement).dataset.c || (e as HTMLElement).dataset.r || String(i); o[k] = {x: r.x, y: r.y, w: r.width, h: r.height, t: (e.textContent || '').slice(0, 60)}; }); return o; }, rsel);
    fs.writeFileSync(`public/cap08/${name}.json`, JSON.stringify(rects, null, 1));
  }
  const mk = rest.find((r) => r.startsWith('mark='));
  if (mk) { const o: any = {}; for (const t of mk.slice(5).split('|')) { const r: any = await p.evaluate(`(${findText})(${JSON.stringify(t)})`); o[t] = r && {...r, y: r.y - (await p.evaluate(() => window.scrollY))}; } fs.writeFileSync(`public/cap08/${name}.json`, JSON.stringify(o, null, 1)); }
  console.log('page', name);
  await p.goto('about:blank#v08');
  process.exit(0);
})();
