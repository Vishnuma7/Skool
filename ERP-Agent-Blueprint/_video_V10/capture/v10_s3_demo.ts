// Step 3 error demo (real): break the TEST key on purpose, show the every-minute schedule, publish the TEST copy,
// wait for the automatic run to fail and Error Alerts to fire, capture the executions, then unpublish + fix the key.
import fs from 'fs';
import {connect, n8n} from './cdp';
import {N8N, mask, n8nTab} from './v10_lib';
import {clean, shot} from './v05_lib';
const env = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const WF = 'qRKHJ185FiUiMGsz', ERR = 'PpAmxlSwA9RRwQ2w', CRED = 'Odoo – Stocky Bot (TEST)';
const BROKEN = 'this-key-is-broken-on-purpose-0000';
const F = (k: string) => `[data-test-id="parameter-input-${k}"]`;
(async () => {
  const b = await connect(); const ctx = b.contexts()[0]; const api = await n8nTab(b);
  const maskKeys = (n: any) => n.evaluate((ks: string[]) => document.querySelectorAll('input').forEach((i) => { if (ks.includes(i.value)) i.value = '••••••••••••••••••••••••'; }), [env.STOCKY_BOT_KEY_LIVE, BROKEN]);
  // 1) break the TEST key in the credential (UI)
  let n = await ctx.newPage(); await n.goto(`${N8N}/home/credentials`); await n.waitForTimeout(5000); await clean(n);
  await n.locator('[data-test-id="resources-list-item"]').filter({hasText: CRED}).first().click(); await n.waitForTimeout(3000);
  const i = n.locator(`${F('password')} input`).first(); await i.click(); await n.keyboard.press('Control+A'); await n.keyboard.insertText(BROKEN);
  await n.click('[data-test-id="credential-save-button"]'); await n.waitForTimeout(8000); await clean(n);
  console.log('broken key test:', await n.evaluate(() => (document.body.innerText.match(/Connection tested successfully|Couldn.t connect[^\n]*/i) || ['?'])[0]));
  await maskKeys(n); await mask(n);
  await shot(n, 's3_test_broken', {pass: F('password'), banner: `js:[...document.querySelectorAll('*')].filter(e => e.children.length <= 1 && /Couldn.t connect|Connection tested/.test(e.textContent)).sort((a, b) => a.textContent.length - b.textContent.length)[0]`});
  await n.click('[data-test-id="dialog-close-button"]').catch(() => n.keyboard.press('Escape')); await n.close();
  // 2) the TEST copy: canvas + every-minute schedule, then Publish
  n = await ctx.newPage(); await n.goto(`${N8N}/workflow/${WF}`); await n.waitForTimeout(6000); await clean(n);
  await shot(n, 's3_test_canvas', {trigger: '[data-test-id=canvas-node][data-node-name="Every minute (test)"]', name: '[data-test-id="workflow-name-input"], [data-test-id="inline-edit-preview"]'});
  await n.locator('[data-test-id=canvas-node][data-node-name="Every minute (test)"]').dblclick(); await n.waitForTimeout(4000); await clean(n);
  await shot(n, 's3_every_minute', {ndv: '[data-test-id="ndv"], .ndv-wrapper'});
  await n.keyboard.press('Escape'); await n.waitForTimeout(800);
  await n.locator('button').filter({hasText: /^Publish$/}).first().click(); await n.waitForTimeout(2000);
  const confirm = n.locator('[role=dialog] button, .el-dialog button').filter({hasText: /^Publish$/});
  if (await confirm.count()) { await confirm.last().click(); await n.waitForTimeout(3000); }
  await clean(n); await shot(n, 's3_test_published', {});
  const t0 = Date.now(); console.log('published at', new Date().toISOString());
  // 3) wait for the failed run + the Error Alerts run
  let failed: any = null, alert: any = null;
  for (let k = 0; k < 30 && !(failed && alert); k++) {
    await api.waitForTimeout(10000);
    const ex = ((await n8n(api, 'GET', '/executions?limit=20')) as any).json?.data?.results ?? [];
    failed = ex.find((e: any) => e.workflowId === WF && e.status === 'error' && Date.parse(e.startedAt) > t0 - 5000) ?? failed;
    alert = ex.find((e: any) => e.workflowId === ERR && Date.parse(e.startedAt) > t0 - 5000) ?? alert;
    console.log(`${(Date.now() - t0) / 1000 | 0}s failed=${failed?.id ?? '-'} alert=${alert?.id ?? '-'}/${alert?.status ?? ''}`);
  }
  // 4) stop it: unpublish the TEST copy right away
  const dd = ((await n8n(api, 'POST', `/workflows/${WF}/deactivate`, {})) as any); console.log('unpublished', dd.status);
  await n.close();
  // 5) executions list + the failed run's detail
  n = await ctx.newPage(); await n.goto(`${N8N}/home/executions`); await n.waitForTimeout(6000); await clean(n);
  await n.evaluate(() => document.querySelectorAll('tbody tr').forEach((r) => { if (!/Stocky – (Daily Reorder Check \(TEST\)|Error Alerts)/.test(r.textContent || '')) (r as HTMLElement).style.display = 'none'; }));
  await mask(n); await shot(n, 's3_exec_list', {});
  if (failed) {
    await n.goto(`${N8N}/workflow/${WF}/executions/${failed.id}`); await n.waitForTimeout(7000); await clean(n); await mask(n);
    await shot(n, 's3_exec_failed', {node: '[data-test-id=canvas-node][data-node-name="Get Products"]'});
    console.log('error text:', (await n.evaluate(() => document.body.innerText)).match(/(Access Denied|Unauthorized|Invalid|error)[^\n]{0,120}/i)?.[0]);
  }
  if (alert) { await n.goto(`${N8N}/workflow/${ERR}/executions/${alert.id}`); await n.waitForTimeout(7000); await clean(n); await mask(n); await shot(n, 's3_exec_alert', {}); }
  await n.close();
  // 6) fix the TEST key again (API) so the credential is healthy
  const creds = ((await n8n(api, 'GET', '/credentials')) as any).json.data as any[];
  const c = creds.find((x) => x.name === CRED && x.type === 'odooApi');
  const r: any = await n8n(api, 'PATCH', `/credentials/${c.id}`, {name: CRED, type: 'odooApi', data: {url: env.ODOO_URL, username: env.STOCKY_BOT_LOGIN, password: env.STOCKY_BOT_KEY_LIVE, db: env.ODOO_DB}});
  console.log('test key fixed', r.status);
  await b.close();
})();
