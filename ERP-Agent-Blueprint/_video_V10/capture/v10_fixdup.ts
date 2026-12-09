import {connect, n8n} from './cdp';
import {N8N} from './v10_lib';
import {clean, shot} from './v05_lib';
const DUP = 'AjHg5ARndHmNv6L6';
(async () => {
  const b = await connect(); const ctx = b.contexts()[0];
  for (const p of ctx.pages()) if (/executions|AjHg5|MsVvi/.test(p.url())) await p.close();
  const n = await ctx.newPage(); await n.goto(`${N8N}/workflow/${DUP}`); await n.waitForTimeout(6000); await clean(n);
  await shot(n, 's3_new_wf', {name: '[data-test-id="workflow-name-input"], [data-test-id="inline-edit-preview"]', add: '[data-test-id="canvas-add-first-step-button"]'});
  await n.close();
  const p = ctx.pages().find((x) => x.url().includes('n8n.cloud'))!;
  const d = ((await n8n(p, 'GET', `/workflows/${DUP}`)) as any).json.data;
  if (d.nodes.length === 0 && d.name === 'Stocky – Error Alerts') {
    console.log('archive', (await n8n(p, 'POST', `/workflows/${DUP}/archive`, {}) as any).status);
    console.log('delete', (await n8n(p, 'DELETE', `/workflows/${DUP}`) as any).status);
  }
  await b.close();
})();
