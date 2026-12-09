// Step 3: add the Gmail "send alert" node to "Stocky – Error Alerts" (via the API), then capture the node + canvas.
// The real recipient is the user's own inbox (same as the free-lesson approvals); every shot shows Sarah's address.
import {connect, n8n} from './cdp';
import {N8N, mask} from './v10_lib';
import {clean, shot} from './v05_lib';
const ID = 'PpAmxlSwA9RRwQ2w';
const MESSAGE = `<p><b>Stocky hit a problem.</b></p>
<p>Workflow: {{ $json.workflow.name }}<br>
Step that failed: {{ $json.execution.lastNodeExecuted }}<br>
Error: {{ $json.execution.error.message }}<br>
Time: {{ $now.toFormat('dd LLL yyyy HH:mm') }}</p>
<p><a href="{{ $json.execution.url }}">Open this run in n8n</a></p>
<p>Nothing was ordered in this run. Check the step above, fix, and re-run.</p>`;
(async () => {
  const b = await connect(); const p = b.contexts()[0].pages().find((x) => x.url().includes('n8n.cloud'))!;
  const d = ((await n8n(p, 'GET', `/workflows/${ID}`)) as any).json.data;
  const creds = ((await n8n(p, 'GET', '/credentials')) as any).json.data as any[];
  const g = creds.find((c) => c.name === 'Gmail – BrightLeaf' && c.type === 'gmailOAuth2');
  const trig = d.nodes.find((x: any) => x.type === 'n8n-nodes-base.errorTrigger');
  if (!d.nodes.some((x: any) => x.name === 'Email Sarah')) {
    d.nodes.push({name: 'Email Sarah', type: 'n8n-nodes-base.gmail', typeVersion: 2.2, position: [trig.position[0] + 260, trig.position[1]], webhookId: crypto.randomUUID(),
      parameters: {sendTo: 'adithyan@experidium.com', subject: '=ALERT: Stocky failed – {{ $json.workflow.name }}', emailType: 'html', message: '=' + MESSAGE, options: {appendAttribution: false}},
      credentials: {gmailOAuth2: {id: g.id, name: g.name}}});
    d.connections = {[trig.name]: {main: [[{node: 'Email Sarah', type: 'main', index: 0}]]}};
    const r: any = await n8n(p, 'PATCH', `/workflows/${ID}`, {name: d.name, nodes: d.nodes, connections: d.connections, settings: {...(d.settings || {}), timezone: 'America/New_York'}, versionId: d.versionId});
    console.log('patched', r.status, r.json?.message ?? '');
  }
  const n = await b.contexts()[0].newPage();
  await n.goto(`${N8N}/workflow/${ID}`); await n.waitForTimeout(5000); await clean(n); await mask(n);
  await shot(n, 's3_errwf_canvas', {trigger: `[data-test-id=canvas-node][data-node-name="${trig.name}"]`, gmail: '[data-test-id=canvas-node][data-node-name="Email Sarah"]'});
  await n.locator('[data-test-id=canvas-node][data-node-name="Email Sarah"]').dblclick(); await n.waitForTimeout(6000); await n.mouse.click(1500, 900); await n.waitForTimeout(800); await clean(n); await mask(n);
  await shot(n, 's3_gmail_ndv', {to: '[data-test-id="parameter-input-sendTo"]', subject: '[data-test-id="parameter-input-subject"]', type: '[data-test-id="parameter-input-emailType"]', msg: '[data-test-id="parameter-input-message"]'});
  await n.keyboard.press('Escape'); await n.close(); await b.close();
})();
