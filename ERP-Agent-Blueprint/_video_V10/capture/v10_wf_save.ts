import fs from 'fs';
import {connect, n8n} from './cdp';
import {n8nTab} from './v10_lib';
(async () => {
  const b = await connect(); const p = await n8nTab(b);
  for (const id of process.argv.slice(2)) { const w = await n8n(p, 'GET', `/workflows/${id}`) as any; fs.writeFileSync(`work/wf_${id}.json`, JSON.stringify(w.json.data, null, 1)); console.log('saved', id, w.json.data.name); }
  await b.close();
})();
