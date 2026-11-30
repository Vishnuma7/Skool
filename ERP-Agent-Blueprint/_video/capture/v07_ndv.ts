// Generic NDV capture: set workflow (upto), open a node, optionally execute, shoot, and save rects for every parameter row.
// usage: npx tsx capture/v07_ndv.ts <shotName> <upto|ALL> <nodeName> [exec] [table|json|schema] [nopin] [keep]
import {open, setWf, gotoWf, openNode, execStep, outMode, shot, peek, closeNdv} from './v07_util';
import {prep} from './snap';
import fs from 'fs';
/** JS that returns {label: rect} for each visible parameter row in the NDV parameter pane. */
export const PARAM_RECTS = `(() => {
  const out = {};
  const rows = [...document.querySelectorAll('[data-test-id=ndv] .parameter-item, [data-test-id=ndv] [data-test-id^=parameter-item], [data-test-id=ndv] .multi-parameter, [data-test-id=ndv] [data-test-id=parameter-input-field]')];
  for (const r of rows) {
    const b = r.getBoundingClientRect(); if (b.width < 20 || b.height < 10) continue;
    const lab = r.querySelector('label, [data-test-id=input-label], .n8n-input-label, .title') ;
    let t = (lab?.textContent || r.getAttribute('data-test-id') || '').replace(/\\s+/g, ' ').trim().slice(0, 40);
    if (!t) continue; while (out[t]) t += '+';
    out[t] = {x: b.x, y: b.y, w: b.width, h: b.height};
  }
  return out;
})()`;
(async () => {
  const [name, upto, nodeName, ...rest] = process.argv.slice(2);
  const {p} = await open();
  if (!rest.includes('keep')) {
    await setWf(p, upto === 'ALL' ? undefined : upto, !rest.includes('nopin'));
    await gotoWf(p);
  } else await prep(p);
  await openNode(p, nodeName);
  if (rest.includes('exec')) await execStep(p, 150000);
  const mode = rest.find((r) => ['table', 'json', 'schema'].includes(r));
  if (mode) await outMode(p, mode);
  const rects: any = await p.evaluate(PARAM_RECTS);
  fs.writeFileSync(`public/cap07/${name}.params.json`, JSON.stringify(rects, null, 1));
  await shot(p, name, {title: '[data-test-id=node-title-container]', output: '[data-test-id=output-panel]', input: '[data-test-id=input-panel]', params: '[data-test-id=node-parameters]'});
  console.log(Object.keys(rects).join(' | '));
  await peek(p, name);
  if (!rest.includes('stay')) await closeNdv(p);
  process.exit(0);
})();
