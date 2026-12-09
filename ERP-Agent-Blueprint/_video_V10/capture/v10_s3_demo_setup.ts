// Step 3 error demo, setup: "Stocky – Daily Reorder Check (TEST)" = copy of the reorder check on the TEST credential,
// schedule every 1 minute, error workflow = Stocky – Error Alerts. Created unpublished. Prints the new id.
import {connect, n8n} from './cdp';
import {n8nTab} from './v10_lib';
const SRC = 'MsVviI0NPAB4qRI7', ERR = 'PpAmxlSwA9RRwQ2w', NAME = 'Stocky – Daily Reorder Check (TEST)';
(async () => {
  const b = await connect(); const p = await n8nTab(b);
  const all = ((await n8n(p, 'GET', '/workflows')) as any).json.data as any[];
  const ex = all.find((w) => w.name === NAME); if (ex) { console.log('exists', ex.id); await b.close(); return; }
  const creds = ((await n8n(p, 'GET', '/credentials')) as any).json.data as any[];
  const test = creds.find((c) => c.name === 'Odoo – Stocky Bot (TEST)' && c.type === 'odooApi');
  const d = ((await n8n(p, 'GET', `/workflows/${SRC}`)) as any).json.data;
  const nodes = d.nodes.map((nd: any) => {
    const x = JSON.parse(JSON.stringify(nd)); delete x.id;
    if (x.type === 'n8n-nodes-base.odoo') x.credentials = {odooApi: {id: test.id, name: test.name}};
    if (x.type === 'n8n-nodes-base.scheduleTrigger') { x.name = 'Every minute (test)'; x.parameters = {rule: {interval: [{field: 'minutes', minutesInterval: 1}]}}; }
    if (x.webhookId) x.webhookId = crypto.randomUUID();
    return x;
  });
  const conn = JSON.parse(JSON.stringify(d.connections).replace(/"Every day at 8 AM"/g, '"Every minute (test)"'));
  const proj = ((await n8n(p, 'GET', '/projects/personal')) as any).json.data.id;
  const r: any = await n8n(p, 'POST', '/workflows', {name: NAME, nodes, connections: conn, active: false, settings: {...d.settings, errorWorkflow: ERR}, projectId: proj});
  console.log('created', r.json?.data?.id ?? JSON.stringify(r).slice(0, 300), 'test cred', test.id);
  await b.close();
})();
