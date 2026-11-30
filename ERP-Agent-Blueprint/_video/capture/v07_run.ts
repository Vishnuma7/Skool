// Execute "Stocky – Morning Reorder" from the editor and print each node's result (from the saved execution).
import fs from 'fs';
import {open, goto} from './v06_util';
import {n8n} from './cdp';
(async () => {
  const id = fs.readFileSync('work/v07/wf_id.txt', 'utf8').trim();
  const {p} = await open();
  if (!process.argv.includes('noclick')) {
    await goto(p, `https://brightleaf.app.n8n.cloud/workflow/${id}`, 'Every Morning 8am');
    await p.waitForTimeout(2000);
    const btn = p.getByRole('button', {name: /Execute workflow/i}).first();
    await btn.click();
    console.log('clicked execute', new Date().toISOString());
    await p.waitForTimeout(Number(process.argv.find((a) => a.startsWith('wait='))?.slice(5) ?? 60000));
  }
  const ex: any = await n8n(p, 'GET', `/executions?filter=${encodeURIComponent(JSON.stringify({workflowId: id}))}&limit=1`);
  const last = ex.json?.data?.results?.[0] ?? ex.json?.data?.[0];
  console.log('last execution', last?.id, last?.status, last?.startedAt, last?.stoppedAt);
  const full: any = await n8n(p, 'GET', `/executions/${last.id}`);
  const raw = full.json?.data?.data;
  fs.writeFileSync('work/v07/last_exec.json', typeof raw === 'string' ? raw : JSON.stringify(raw));
  console.log('saved work/v07/last_exec.json', (typeof raw === 'string' ? raw.length : 0));
  process.exit(0);
})();
