// Canvas captures per stage + node picker + workflow list.
import {execSync} from 'child_process';
import {open, shot, gotoWf, node} from './v08_util';
import {prep} from './snap';
const NODES = ['When chat message received', 'AI Agent', 'Anthropic Chat Model', 'Simple Memory', 'get_products_and_stock', 'get_reorder_rules', 'get_supplier_info', 'get_weather', 'get_exchange_rates', 'get_public_holidays'];
const T = () => { const t: Record<string, string> = {name: 'js:[...document.querySelectorAll("*")].find(e => e.children.length === 0 && e.textContent.trim() === "Stocky – Risk Radar")'}; for (const n of NODES) t[n] = node(n); t.toolPlus = 'js:[...document.querySelectorAll("[data-test-id=canvas-handle-plus], [data-test-id*=plus]")].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.y > 300; }).sort((a, b) => b.getBoundingClientRect().x - a.getBoundingClientRect().x)[0]'; return t; };
(async () => {
  const which = process.argv.slice(2);
  const {p} = await open();
  if (which.includes('list')) {
    await p.goto('https://brightleaf.app.n8n.cloud/home/workflows', {waitUntil: 'domcontentloaded'}); await p.getByText('Stocky – Risk Radar', {exact: true}).first().waitFor({timeout: 90000}); await p.waitForTimeout(2500); await prep(p); await p.waitForTimeout(1500);
    await shot(p, 's3_list', {row: 'js:[...document.querySelectorAll("*")].filter(e => e.children.length === 0 && e.textContent.trim() === "Stocky – Risk Radar")[0]'});
  }
  for (const st of ['base', 'weather', 'currency', 'all', 'sys']) {
    if (!which.includes(st)) continue;
    execSync(`npx tsx capture/v08_build.ts set ${st}`, {stdio: 'inherit'});
    await gotoWf(p);
    await shot(p, `cv_${st}`, T());
    if (st === 'base' && which.includes('picker')) {
      // node picker from the "+" under Tool
      const r: any = await p.evaluate(`(() => { const lab = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === 'Tool'); const b = lab.getBoundingClientRect(); const cands = [...document.querySelectorAll('[data-test-id*=plus], button, [class*=plus]')].map(e => ({e, r: e.getBoundingClientRect()})).filter(o => o.r.width > 0 && o.r.width < 40 && Math.abs(o.r.x + o.r.width / 2 - (b.x + b.width / 2)) < 30 && o.r.y > b.y && o.r.y < b.y + 80); const o = cands[0]; return o ? {x: o.r.x + o.r.width / 2, y: o.r.y + o.r.height / 2} : null; })()`);
      console.log('plus', r);
      if (r) {
        await p.mouse.click(r.x, r.y); await p.waitForTimeout(2000);
        await shot(p, `pk_${st}_0`, {search: '[data-test-id=node-creator-search-bar] input, [data-test-id=search-bar] input'}, true);
        await p.keyboard.type('HTTP', {delay: 120}); await p.waitForTimeout(1800);
        await shot(p, `pk_${st}_1`, {item: 'js:[...document.querySelectorAll("[data-test-id=node-creator] *")].filter(e => e.children.length === 0 && e.textContent.trim() === "HTTP Request Tool")[0]'}, true);
        await p.keyboard.press('Escape'); await p.waitForTimeout(800); await p.keyboard.press('Escape');
      }
    }
  }
  process.exit(0);
})();
