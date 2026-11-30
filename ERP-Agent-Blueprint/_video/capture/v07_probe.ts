import {connect, pageFor, n8n} from './cdp';
(async () => {
  const b = await connect();
  const p = await pageFor(b, 'n8n.cloud');
  await p.waitForTimeout(15000);
  console.log('n8n url', p.url());
  const w = await n8n(p, 'GET', '/workflows');
  console.log('workflows', w.status, JSON.stringify((w as any).json?.data?.map((x: any) => [x.id, x.name]) ?? (w as any).text).slice(0, 600));
  const c = await n8n(p, 'GET', '/credentials');
  console.log('creds', c.status, JSON.stringify((c as any).json?.data?.map((x: any) => [x.id, x.name, x.type]) ?? (c as any).text).slice(0, 800));
  const g = await pageFor(b, 'docs.google.com');
  console.log('sheets', g.url(), await g.title());
  await b.close().catch(() => {});
  process.exit(0);
})();
