import fs from 'fs';
import {connect, n8n} from './cdp';
import {n8nTab} from './v10_lib';
(async () => {
  const b = await connect(); const p = await n8nTab(b);
  for (const id of process.argv.slice(2)) {
    const d = ((await n8n(p, 'GET', `/workflows/${id}`)) as any).json.data;
    console.log(d.name, 'updated', d.updatedAt, 'nodes', d.nodes.length, d.nodes.map((x: any) => x.name).join(', '));
  }
  await b.close();
})();
