import fs from 'fs';
import {connect, n8n} from './cdp';
import {n8nTab} from './v10_lib';
(async () => {
  const b = await connect(); const p = await n8nTab(b);
  for (const id of process.argv.slice(2)) { const r: any = await n8n(p, 'GET', `/executions/${id}`); fs.writeFileSync(`work/exec_${id}.json`, JSON.stringify(r.json?.data, null, 1)); console.log('saved', id); }
  await b.close();
})();
