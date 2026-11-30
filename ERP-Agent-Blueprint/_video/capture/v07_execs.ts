import {open} from './v07_util';
import {n8n} from './cdp';
import fs from 'fs';
(async () => { const {p} = await open(); const id = fs.readFileSync('work/v07/wf_id.txt','utf8').trim();
  const ex: any = await n8n(p, 'GET', `/executions?filter=${encodeURIComponent(JSON.stringify({workflowId: id}))}&limit=30`);
  for (const e of (ex.json?.data?.results ?? [])) console.log(e.id, e.status, e.mode, e.startedAt);
  process.exit(0); })();
