// Short intro: public (logged-out) Skool About page of Agentic SCM, for the "Skool community" line (so_7).
import {connect} from './cdp';
import * as fs from 'fs';
(async () => {
  const b = await connect();
  const ctx = await b.newContext({viewport: {width: 1920, height: 1080}, deviceScaleFactor: 2});   // fresh, logged-out context
  const p = await ctx.newPage();
  await p.goto('https://www.skool.com/agentic-scm-6915/about', {waitUntil: 'networkidle', timeout: 60000}).catch(() => {});
  await p.waitForTimeout(4000);
  await p.mouse.move(1919, 1079);
  await p.screenshot({path: 'public/cap/skool_about.png'});
  const r = await p.evaluate(`(() => { const q = (s) => { const e = [...document.querySelectorAll('*')].find(x => x.children.length === 0 && x.textContent.trim() === s); if (!e) return null; const r = e.getBoundingClientRect(); return {x: r.x, y: r.y, w: r.width, h: r.height}; };
    return {title: q('Agentic SCM'), members: [...document.querySelectorAll('*')].filter(x => /members$/.test(x.textContent.trim()) && x.children.length === 0).map(e => { const r = e.getBoundingClientRect(); return {t: e.textContent.trim(), x: r.x, y: r.y}; }), price: [...document.querySelectorAll('*')].filter(x => /\$\d+/.test(x.textContent) && x.children.length === 0).map(e => { const r = e.getBoundingClientRect(); return {t: e.textContent.trim(), x: r.x, y: r.y}; })}; })()`);
  console.log(JSON.stringify(r));
  fs.writeFileSync('public/cap/skool_about.json', JSON.stringify(r, null, 1));
  await ctx.close(); process.exit(0);
})();
