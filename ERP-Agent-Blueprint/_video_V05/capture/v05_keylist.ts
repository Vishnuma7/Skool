// Re-capture the Console key list with full masking (email + partial key).
import {connect} from './cdp';
import {byText, emulate} from './snap';
import {MASK} from './v05_console';
import {shot} from './v05_lib';
// Any leaf element showing part of a key ("sk-ant-usr-1va...PwAA" style) becomes a fully dotted key.
const KM = String.raw`(() => {
  for (const e of document.querySelectorAll('body *')) {
    if (e.children.length) continue;
    const t = e.textContent || '';
    if (/sk-ant-/.test(t) || /\.\.\.[A-Za-z0-9]{4}\s*$/.test(t)) e.textContent = 'sk-ant-••••••••';
  }
  const setV = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  document.querySelectorAll('input').forEach((i) => { if (/sk-ant-/.test(i.value)) setV.call(i, 'sk-ant-••••••••'); });
})()`;
(async () => {
  const b = await connect(); const p = await b.contexts()[0].newPage(); await emulate(p);
  await p.goto('https://platform.claude.com/settings/keys'); await p.waitForTimeout(4000);
  for (let i = 0; i < 2; i++) { await p.evaluate(MASK); await p.evaluate(KM); await p.waitForTimeout(800); }
  await p.mouse.move(1919, 1079);
  const t = await p.evaluate(`document.body.innerText`) as string;
  console.log('leak check:', (t.match(/.{0,30}(experidium|Adithyan|sk-ant-[A-Za-z0-9]).{0,20}/g) || ['clean']).join(' // '));
  await shot(p, 'c3_keylist', {row: byText('n8n-stocky-brightleaf', 'td, div, span')});
  await p.close(); process.exit(0);
})();
