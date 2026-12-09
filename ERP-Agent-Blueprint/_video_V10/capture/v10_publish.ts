// usage: npx tsx capture/v10_publish.ts <id> [on|off]
import {connect, n8n} from './cdp';
import {n8nTab} from './v10_lib';
(async () => {
  const [id, mode = 'on'] = process.argv.slice(2);
  const b = await connect(); const p = await n8nTab(b);
  const d = ((await n8n(p, 'GET', `/workflows/${id}`)) as any).json.data;
  const r: any = mode === 'on' ? await n8n(p, 'POST', `/workflows/${id}/activate`, {versionId: d.versionId}) : await n8n(p, 'POST', `/workflows/${id}/deactivate`, {});
  console.log(d.name, mode, r.status, JSON.stringify(r.json?.data?.active ?? r.json ?? r.text).slice(0, 200));
  await b.close();
})();
