// Video 5 · S5 part C: fit canvas, the three plugs, Anthropic Chat Model + credential + newest Sonnet, run, output, executions.
import {clean, shot, sleep} from './v05_lib';
import {SB, TID} from './v05_s5a';
import {wfPage} from './v05_s5b';
const AGENT = '[data-test-id=canvas-node][data-node-name="AI Agent"]';
const plusUnder = `js:(() => { const a = document.querySelector('${AGENT}').getBoundingClientRect();
  return [...document.querySelectorAll('[data-test-id="canvas-handle-plus"]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.y > a.y + a.height - 5; }).sort((x, y) => x.getBoundingClientRect().x - y.getBoundingClientRect().x)[0]; })()`;
const plugLabels = `js:(() => { const a = document.querySelector('${AGENT}').getBoundingClientRect();
  const els = [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /^(Chat Model\\*?|Memory|Tool)$/.test(e.textContent.trim()) && e.getBoundingClientRect().y > a.y + a.height - 5);
  if (!els.length) return null; const xs = els.map(e => e.getBoundingClientRect()); const x0 = Math.min(...xs.map(r => r.x)), x1 = Math.max(...xs.map(r => r.x + r.width)), y0 = Math.min(...xs.map(r => r.y)), y1 = Math.max(...xs.map(r => r.y + r.height));
  const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:' + x0 + 'px;top:' + y0 + 'px;width:' + (x1 - x0) + 'px;height:' + (y1 - y0 + 60) + 'px;pointer-events:none'; document.body.appendChild(d); setTimeout(() => d.remove(), 2000); return d; })()`;
(async () => {
  const p = await wfPage();
  await p.click(TID('zoom-to-fit')); await sleep(p, 1500); await clean(p);
  const R = await shot(p, 's5_plugs', {agent: AGENT, chatPlus: plusUnder, plugs: plugLabels, trigger: '[data-test-id=canvas-node]'});
  const cp = R.chatPlus!; await p.mouse.click(cp.x + cp.w / 2, cp.y + cp.h / 2); await sleep(p, 1500); await clean(p);
  console.log('model list:', await p.evaluate(`[...document.querySelectorAll('[data-test-id="node-creator-item-name"]')].map(e => e.textContent.trim()).slice(0, 8).join(' | ')`));
  await shot(p, 's5_models', {panel: TID('node-creator'), anthropic: `js:[...document.querySelectorAll('[data-test-id="node-creator-item-name"]')].find(e => e.textContent.trim() === 'Anthropic Chat Model')?.closest('[data-test-id="item-iterator-item"]')`});
  await p.locator(TID('node-creator-item-name'), {hasText: /^Anthropic Chat Model$/}).first().click(); await sleep(p, 3000); await clean(p);
  console.log('model ndv params:', await p.evaluate(`[...new Set([...document.querySelectorAll('[data-test-id="ndv"] [data-test-id^="parameter-input-"], [data-test-id="ndv"] [data-test-id*="credential"]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.getAttribute('data-test-id')))].join(' ;; ')`));
  console.log('credential shown:', await p.evaluate(`(document.querySelector('[data-test-id="ndv"] [data-test-id="node-credentials-select"] input') || {}).value || '?'`));
  await shot(p, 's5_model_ndv', {cred: TID('node-credentials-select'), model: '[data-test-id="ndv"] [data-test-id="parameter-input-model"]'});
  // model dropdown → newest Sonnet
  await p.locator('[data-test-id="ndv"] [data-test-id="parameter-input-model"]').first().click(); await sleep(p, 2500); await clean(p);
  const opts: string[] = await p.evaluate(`[...document.querySelectorAll('.el-select-dropdown__item, [role=option]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.textContent.trim())`) as string[];
  console.log('models:', opts.slice(0, 15).join(' | '));
  const sonnet = opts.find((o) => /Sonnet 5\.5/i.test(o)) ?? opts.find((o) => /Sonnet/i.test(o));
  console.log('choosing:', sonnet);
  await shot(p, 's5_model_list', {model: '[data-test-id="ndv"] [data-test-id="parameter-input-model"]', sonnet: `js:[...document.querySelectorAll('.el-select-dropdown__item, [role=option]')].find(e => e.getBoundingClientRect().width > 0 && e.textContent.trim() === ${JSON.stringify(sonnet)})`});
  await p.locator('.el-select-dropdown__item, [role=option]').filter({hasText: sonnet!}).first().click(); await sleep(p, 1500); await clean(p);
  await shot(p, 's5_model_set', {cred: TID('node-credentials-select'), model: '[data-test-id="ndv"] [data-test-id="parameter-input-model"]'});
  await p.click(TID('ndv-close-button')); await sleep(p, 1500);
  await p.click(TID('zoom-to-fit')); await sleep(p, 1500); await clean(p);
  const MODEL = '[data-test-id=canvas-node][data-node-name="Anthropic Chat Model"]';
  await shot(p, 's5_recipe', {trigger: '[data-test-id=canvas-node]', agent: AGENT, model: MODEL, exec: TID('execute-workflow-button')});
  await p.keyboard.press('Control+s'); await sleep(p, 1500);
  // run it (real Claude call, < 1 cent)
  await p.click(TID('execute-workflow-button')); await sleep(p, 1500); await clean(p);
  await shot(p, 's5_running', {agent: AGENT, model: MODEL});
  const t0 = Date.now();
  for (let i = 0; i < 60; i++) { await sleep(p, 500); const done = await p.evaluate(`!document.querySelector('[data-test-id="execute-workflow-button"]')?.textContent.includes('Stop') && !!document.querySelector('${AGENT} [data-test-id*="success"], ${AGENT} .success, ${AGENT} svg[data-icon*="check"]')`); if (done) break; }
  console.log('run took ~', ((Date.now() - t0) / 1000).toFixed(1), 's');
  await sleep(p, 1500); await clean(p);
  await shot(p, 's5_ran', {agent: AGENT, model: MODEL, trigger: '[data-test-id=canvas-node]'});
  process.exit(0);
})();
