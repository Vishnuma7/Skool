import {connect, n8n} from './cdp';
(async () => {
  const b = await connect(); const p = b.contexts()[0].pages().find((x) => x.url().includes('n8n.cloud'))!;
  for (const id of ['MsVviI0NPAB4qRI7', 'AT07Nwf58VOu8t4X', 'UPfBinTcjatIXXfQ']) {
    const d = ((await n8n(p, 'GET', `/workflows/${id}`)) as any).json.data;
    for (const nd of d.nodes) if (nd.type.endsWith('.agent')) nd.parameters.options = {...(nd.parameters.options || {}), maxIterations: 10};
    const r: any = await n8n(p, 'PATCH', `/workflows/${id}`, {name: d.name, nodes: d.nodes, connections: d.connections, settings: d.settings, versionId: d.versionId});
    console.log(d.name, r.status);
  }
  await b.close();
})();
