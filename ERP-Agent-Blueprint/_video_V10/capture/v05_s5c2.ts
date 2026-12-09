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
  const p = await wfPage(); await clean(p);
  const ITEM = `js:[...document.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim() === 'Claude Sonnet 5.5' && e.getBoundingClientRect().width > 0)[0]`;
  await shot(p, 's5_model_list', {model: '[data-test-id="ndv"] [data-test-id="parameter-input-model"]', sonnet: ITEM});
  await p.getByText('Claude Sonnet 5.5', {exact: true}).first().click(); await sleep(p, 1500); await clean(p);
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
