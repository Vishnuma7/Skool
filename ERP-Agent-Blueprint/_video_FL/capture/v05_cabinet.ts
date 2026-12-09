// Video 5 · S6 end: the "key cabinet" with just this video's two credentials (other credentials hidden in the capture only).
import {clean, N8N, open, shot} from './v05_lib';
const KEEP = String.raw`(() => {
  document.querySelectorAll('[data-test-id="resources-list-item"]').forEach((c) => {
    const t = c.textContent || '';
    const keep = t.includes('Anthropic – BrightLeaf') || (t.includes('Odoo – BrightLeaf') && !t.includes('(API Key)'));
    if (!keep) c.style.setProperty('display', 'none', 'important');
  });
  // "used by N workflows" badges belong to other videos' workflows
  document.querySelectorAll('[data-test-id="credential-card-dependents"]').forEach((e) => e.style.setProperty('visibility', 'hidden', 'important'));
})()`;
(async () => {
  const n = await open(); await n.goto(`${N8N}/home/credentials`); await n.waitForTimeout(4000); await clean(n);
  await n.evaluate(KEEP);
  await shot(n, 's6_cabinet', {
    anth: `js:[...document.querySelectorAll('[data-test-id="resources-list-item"]')].find(c => /Anthropic/.test(c.textContent) && c.offsetParent)`,
    odoo: `js:[...document.querySelectorAll('[data-test-id="resources-list-item"]')].find(c => /Odoo – BrightLeaf/.test(c.textContent) && c.offsetParent)`,
  });
  console.log('visible cards:', await n.evaluate(`[...document.querySelectorAll('[data-test-id="resources-list-item"]')].filter(c => c.offsetParent).map(c => c.textContent.trim().slice(0, 60)).join(' || ')`));
  process.exit(0);
})();
