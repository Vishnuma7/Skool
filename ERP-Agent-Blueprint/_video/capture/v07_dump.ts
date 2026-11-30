import {open} from './v06_util';
import {n8n} from './cdp';
import fs from 'fs';
(async () => {
  const {p} = await open();
  for (const id of ['kY7MgLLzqM76D3lP', 'CnZDME5og3w9lC4Q', 'CWCYjeR8eNwIMJIt']) {
    const r: any = await n8n(p, 'GET', `/workflows/${id}`);
    fs.writeFileSync(`work/v07/wf_${id}.json`, JSON.stringify(r.json.data, null, 1));
    console.log(id, r.json.data.name, r.json.data.nodes.map((n: any) => `${n.name}=${n.type}@${n.typeVersion}`).join(' | '));
  }
  process.exit(0);
})();
