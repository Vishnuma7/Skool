// Video 5 · S1_05 / S2_01: n8n Overview with an empty workflow list (existing workflows hidden in the capture only).
import {clean, N8N, open, shot} from './v05_lib';
const HIDE = String.raw`(() => {
  let hidden = 0;
  for (const e of document.querySelectorAll('*')) {
    if (e.children.length || !/^(Stocky.*|Old-style alert|V05 Hello World|My workflow.*)$/.test((e.textContent || '').trim())) continue;
    let c = e, ok = false;
    for (let i = 0; i < 8 && c.parentElement; i++) {
      c = c.parentElement;
      const r = c.getBoundingClientRect();
      if (/Overview/.test(c.textContent || '')) break;              // never climb into the page
      if (r.height > 40 && r.height < 120 && r.width > 700) { ok = true; break; }
    }
    if (ok) { c.style.setProperty('display', 'none', 'important'); hidden++; }
  }
  return hidden;
})()`;
(async () => {
  const n = await open();
  await n.goto(`${N8N}/home/workflows`);
  await n.getByText('Old-style alert').first().waitFor({timeout: 30000}).catch(() => console.log('list not found'));
  await n.waitForTimeout(2500); await clean(n);
  console.log('rows hidden:', await n.evaluate(HIDE)); await n.waitForTimeout(500);
  await shot(n, 's1_overview', {
    create: `js:[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Create workflow')`,
    credTab: `js:[...document.querySelectorAll('a, div, span')].filter(e => e.children.length === 0 && e.textContent.trim() === 'Credentials')[0]`,
    wfTab: `js:[...document.querySelectorAll('a, div, span')].filter(e => e.children.length === 0 && e.textContent.trim() === 'Workflows')[0]`,
  });
  process.exit(0);
})();
