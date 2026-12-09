import {connect, n8n} from './cdp';
(async () => {
  const b = await connect(); const ctx = b.contexts()[0];
  const p = ctx.pages().find((x) => x.url().includes('n8n.cloud')) ?? await ctx.newPage();
  if (!p.url().includes('n8n.cloud')) { await p.goto('https://brightleaf.app.n8n.cloud/home/workflows', {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(6000); }
  console.log('url', p.url());
  const w = await n8n(p, 'GET', '/workflows?includeScopes=false') as any;
  console.log('workflows', w.status, JSON.stringify((w.json?.data ?? []).map((x: any) => [x.id, x.name, x.active])));
  const c = await n8n(p, 'GET', '/credentials') as any;
  console.log('credentials', c.status, JSON.stringify((c.json?.data ?? []).map((x: any) => [x.id, x.name, x.type])));
  const s = await n8n(p, 'GET', '/settings') as any;
  console.log('version', s.json?.data?.versionCli, 'plan?', JSON.stringify(s.json?.data?.license ?? {}).slice(0, 200));
  await b.close();
})();
