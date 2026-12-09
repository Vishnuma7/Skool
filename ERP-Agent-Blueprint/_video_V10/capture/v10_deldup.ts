import {connect, n8n} from './cdp';
const DUP = 'AjHg5ARndHmNv6L6';
(async () => {
  const b = await connect(); const ctx = b.contexts()[0];
  let p = ctx.pages().find((x) => x.url().includes('n8n.cloud'));
  if (!p) { p = await ctx.newPage(); await p.goto('https://brightleaf.app.n8n.cloud/home/workflows'); await p.waitForTimeout(5000); }
  const d = ((await n8n(p, 'GET', `/workflows/${DUP}`)) as any).json.data;
  if (d && d.nodes.length === 0 && d.name === 'Stocky – Error Alerts') {
    console.log('archive', (await n8n(p, 'POST', `/workflows/${DUP}/archive`, {}) as any).status);
    console.log('delete', (await n8n(p, 'DELETE', `/workflows/${DUP}`) as any).status);
  } else console.log('not found / not empty', !!d);
  await b.close();
})();
