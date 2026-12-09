// dump node types/params of an existing workflow (read-only) to copy node shapes
import {connect, n8n} from './cdp';
(async () => {
  const b = await connect(); const p = b.contexts()[0].pages().find((x) => x.url().includes('n8n.cloud'))!;
  const id = process.argv[2];
  const w = await n8n(p, 'GET', `/workflows/${id}`) as any;
  const d = w.json?.data;
  console.log(d.name, JSON.stringify(d.settings));
  for (const nd of d.nodes) console.log('-', nd.name, '|', nd.type, nd.typeVersion, JSON.stringify(nd.parameters).slice(0, 260), nd.credentials ? JSON.stringify(nd.credentials) : '');
  console.log('conn', JSON.stringify(d.connections).slice(0, 600));
  await b.close();
})();
