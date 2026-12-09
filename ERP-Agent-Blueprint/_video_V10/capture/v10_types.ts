import {connect, pageFor} from './cdp';
(async () => {
  const b = await connect(); const p = await pageFor(b, 'n8n.cloud');
  const res = await p.evaluate(async () => {
    const all = await (await fetch('/types/nodes.json')).json();
    return all.filter((n: any) => ['n8n-nodes-base.odooTool', 'n8n-nodes-base.odoo', 'n8n-nodes-base.errorTrigger', '@n8n/n8n-nodes-langchain.agent'].includes(n.name)).map((n: any) => ({
      name: n.name, version: n.version, creds: (n.credentials || []).map((c: any) => [c.name, JSON.stringify(c.displayOptions || {})]),
      auth: (n.properties || []).filter((x: any) => x.name === 'authentication').map((x: any) => JSON.stringify(x.options?.map((o: any) => o.value)) + ' default=' + x.default)}));
  });
  console.log(JSON.stringify(res, null, 1)); await b.close();
})();
