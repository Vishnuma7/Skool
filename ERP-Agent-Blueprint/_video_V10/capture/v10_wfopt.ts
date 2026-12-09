import {connect, n8n} from './cdp';
import {n8nTab} from './v10_lib';
(async () => {
  const b = await connect(); const p = await n8nTab(b);
  const d = ((await n8n(p, 'GET', `/workflows/${process.argv[2]}`)) as any).json.data;
  const a = d.nodes.find((x: any) => x.type.endsWith('.agent'));
  console.log(d.name, d.updatedAt, 'maxIterations=', a.parameters.options?.maxIterations);
  await b.close();
})();
