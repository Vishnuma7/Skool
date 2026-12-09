import {connect, n8n} from './cdp';
(async () => {
  const b = await connect(); const p = b.contexts()[0].pages().find((x) => x.url().includes('n8n.cloud'))!;
  for (const id of ['MsVviI0NPAB4qRI7', 'u413JeQfKx6eATIV', 'AT07Nwf58VOu8t4X', 'UPfBinTcjatIXXfQ']) {
    const d = ((await n8n(p, 'GET', `/workflows/${id}`)) as any).json.data;
    console.log(d.name, 'current errorWorkflow=', d.settings?.errorWorkflow);
    if (d.settings?.errorWorkflow === 'PpAmxlSwA9RRwQ2w') continue;
    const r: any = await n8n(p, 'PATCH', `/workflows/${id}`, {settings: {...d.settings, errorWorkflow: 'PpAmxlSwA9RRwQ2w'}, versionId: d.versionId});
    console.log('  ->', r.status, JSON.stringify(r.json ?? r.text).slice(0, 300));
  }
  await b.close();
})();
