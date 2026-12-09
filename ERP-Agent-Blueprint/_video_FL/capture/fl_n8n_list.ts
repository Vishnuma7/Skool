// Free lesson: list n8n workflows + credentials (names/types only) and dump a workflow's node list, via the logged-in session.
import {open, N8N} from './v05_lib';
import * as fs from 'fs';

(async () => {
  const p = await open();
  if (!p.url().includes('n8n.cloud')) await p.goto(`${N8N}/home/workflows`, {waitUntil: 'domcontentloaded'});
  const res = await p.evaluate(String.raw`(async () => {
    const j = async (u) => { const r = await fetch(u, {credentials: 'include', headers: {'browser-id': localStorage.getItem('n8n-browserId') || ''}}); return r.ok ? (await r.json()).data : 'HTTP ' + r.status; };
    const wfs = await j('/rest/workflows');
    const creds = await j('/rest/credentials');
    const out = {wfs: Array.isArray(wfs) ? wfs.map(w => ({id: w.id, name: w.name, active: w.active, updatedAt: w.updatedAt})) : wfs,
      creds: Array.isArray(creds) ? creds.map(c => ({id: c.id, name: c.name, type: c.type})) : creds, detail: {}};
    if (Array.isArray(wfs)) for (const w of wfs.filter(w => /stocky/i.test(w.name))) {
      const d = await j('/rest/workflows/' + w.id);
      out.detail[w.name] = d;
    }
    return out;
  })()`);
  fs.writeFileSync('work/n8n_dump.json', JSON.stringify(res, null, 1));
  const r = res as any;
  console.log(JSON.stringify({wfs: r.wfs, creds: r.creds}, null, 1));
  for (const [n, d] of Object.entries<any>(r.detail)) {
    console.log('==', n);
    for (const nd of d.nodes ?? []) console.log(' -', nd.name, '|', nd.type, nd.credentials ? JSON.stringify(Object.values(nd.credentials).map((c: any) => c.name)) : '');
    console.log(' connections:', JSON.stringify(Object.fromEntries(Object.entries<any>(d.connections ?? {}).map(([k, v]) => [k, Object.values(v).flat(2).map((x: any) => x?.node)]))));
  }
  process.exit(0);
})();
