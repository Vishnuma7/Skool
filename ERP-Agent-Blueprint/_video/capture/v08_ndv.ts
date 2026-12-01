// Set a preset, open its node, optionally execute (tool test), shoot with param rects.
// usage: npx tsx capture/v08_ndv.ts <shotName> <preset> [exec=k1:v1,k2:v2] [stay] [nogo]
import {execSync} from 'child_process';
import fs from 'fs';
import {open, shot, peek, gotoWf, node} from './v08_util';
import {PRESETS} from './v08_build';
import {prep} from './snap';
export const PARAM_RECTS = `(() => {
  const out = {};
  const rows = [...document.querySelectorAll('[data-test-id=ndv] [data-test-id^=parameter-item], [data-test-id=ndv] .parameter-item, [data-test-id=ndv] [data-test-id=parameter-input-field], [data-test-id=ndv] [data-test-id=fixed-collection-item]')];
  for (const r of rows) {
    const b = r.getBoundingClientRect(); if (b.width < 20 || b.height < 10) continue;
    const lab = r.querySelector('label, [data-test-id=input-label], .n8n-input-label, .title');
    let t = (lab?.textContent || r.getAttribute('data-test-id') || '').replace(/\\s+/g, ' ').trim().slice(0, 40);
    if (!t) continue; while (out[t]) t += '+';
    out[t] = {x: b.x, y: b.y, w: b.width, h: b.height};
  }
  return out;
})()`;
export const expand = async (p: any) => {
  for (const t of ['latitude', 'longitude', 'daily', 'timezone', 'forecast_days', 'from', 'to', 'timezone', 'forecast_days']) {
    const l = p.locator('[data-test-id=node-parameters]').getByText(t, {exact: true});
    if (await l.count()) { await l.first().scrollIntoViewIfNeeded().catch(() => {}); const bb = await l.first().boundingBox(); if (bb && bb.height < 40 && !(await p.evaluate(([x, y]: number[]) => { const e = document.elementFromPoint(x, y); return !!e?.closest('input'); }, [bb.x + 5, bb.y + 5]))) { await p.mouse.click(bb.x - 10, bb.y + bb.height / 2); await p.waitForTimeout(600); } }
  }
  await p.evaluate(`(() => { const ps = document.querySelector('[data-test-id=node-parameters]'); let e = ps; while (e && !(e.scrollHeight > e.clientHeight + 10 && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement; if (e) e.scrollTop = 0; })()`);
  await p.evaluate(`document.querySelectorAll('[data-test-id=node-parameters] textarea').forEach(t => { t.style.height = (t.scrollHeight + 6) + 'px'; t.style.maxHeight = 'none'; })`);
  await p.waitForTimeout(800);
};
(async () => {
  const [name, preset, ...rest] = process.argv.slice(2);
  const pr = PRESETS[preset]; if (!pr) throw new Error('preset ' + preset);
  if (!rest.includes('nogo')) execSync(`npx tsx capture/v08_build.ts set ${preset}`, {stdio: 'inherit'});
  const {p} = await open();
  if (!rest.includes('nogo')) await gotoWf(p); else await prep(p);
  await p.locator(node(pr.node)).first().dblclick(); await p.locator('[data-test-id=ndv]').first().waitFor({timeout: 60000});
  await p.waitForTimeout(2500);
  await expand(p);
  const ex = rest.find((r) => r.startsWith('exec='));
  if (ex) {
    await p.locator('[data-test-id=ndv]').getByRole('button', {name: /Execute step|Test step/i}).first().click();
    await p.waitForTimeout(2500);
    await shot(p, `${name}_dialog0`, {}, true);
    const vals = ex.slice(5).split(',').filter(Boolean).map((kv) => kv.split(':'));
    const inputs = p.locator('.el-dialog input, [role=dialog] input, [data-test-id*=from-ai] input, [class*=modal] input');
    const n = await inputs.count(); console.log('dialog inputs', n);
    for (let i = 0; i < Math.min(n, vals.length); i++) { await inputs.nth(i).click(); await inputs.nth(i).type(vals[i][1], {delay: 40}); }
    await p.waitForTimeout(600);
    await shot(p, `${name}_dialog1`, {}, true);
    await p.locator('.el-dialog, [role=dialog], [class*=modal]').getByRole('button', {name: /Execute|Run|Test/i}).last().click().catch((e) => console.log('nobtn', String(e).slice(0, 60)));
    for (let i = 0; i < 30; i++) { await p.waitForTimeout(1500); const ok = await p.evaluate(`/item/.test(document.querySelector('[data-test-id=output-panel]')?.textContent || '')`); if (ok) break; }
    await p.waitForTimeout(1500);
  }
  const sc = rest.find((r) => r.startsWith('scroll='));
  if (sc) { await p.evaluate(`(() => { const ps = document.querySelector('[data-test-id=node-parameters]'); let e = ps; while (e && !(e.scrollHeight > e.clientHeight + 10 && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement; if (e) e.scrollTop = ${sc.slice(7)}; })()`); await p.waitForTimeout(800); }
  const rects: any = await p.evaluate(PARAM_RECTS);
  fs.writeFileSync(`public/cap08/${name}.params.json`, JSON.stringify(rects, null, 1));
  await shot(p, name, {title: '[data-test-id=node-title-container]', output: '[data-test-id=output-panel]', params: '[data-test-id=node-parameters]'});
  console.log(Object.keys(rects).join(' | '));
  await peek(p, name);
  if (!rest.includes('stay')) { await p.keyboard.press('Escape'); await p.waitForTimeout(800); }
  process.exit(0);
})();
