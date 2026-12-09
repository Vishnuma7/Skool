// Step 3: "Stocky – Daily Reorder Check" -> ... menu -> Settings -> Error Workflow = "Stocky – Error Alerts" -> Save (UI, captured).
// Then the same setting on Chat, Supplier Risk Check and Monday Report via the API.
import {connect, n8n} from './cdp';
import {N8N} from './v10_lib';
import {clean, shot} from './v05_lib';
const ERR = 'PpAmxlSwA9RRwQ2w';
const UI = 'MsVviI0NPAB4qRI7';
const REST = ['u413JeQfKx6eATIV', 'AT07Nwf58VOu8t4X', 'UPfBinTcjatIXXfQ'];
const txt = (t: string) => `js:[...document.querySelectorAll('*')].filter(e => e.children.length === 0 && e.offsetParent && e.textContent.trim() === ${JSON.stringify(t)}).pop()`;
(async () => {
  const b = await connect(); const n = await b.contexts()[0].newPage();
  await n.goto(`${N8N}/workflow/${UI}`); await n.waitForTimeout(6000); await clean(n);
  await n.click('[data-test-id="workflow-menu"]'); await n.waitForTimeout(1000); await clean(n);
  console.log('menu', await n.$$eval('[data-test-id^="workflow-menu-item"], .el-dropdown-menu__item, [role=menuitem]', (els) => els.filter((e) => (e as HTMLElement).offsetParent).map((e) => e.textContent?.trim())));
  await shot(n, 's3_wf_menu', {settings: txt('Settings')});
  await n.getByText('Settings', {exact: true}).last().click(); await n.waitForTimeout(2000); await clean(n);
  await shot(n, 's3_wf_settings0', {err: '[data-test-id="workflow-settings-error-workflow"]', save: '[data-test-id="workflow-settings-save-button"]'});
  await n.click('[data-test-id="workflow-settings-error-workflow"]'); await n.waitForTimeout(1200); await clean(n);
  await shot(n, 's3_wf_settings_dd', {opt: txt('Stocky – Error Alerts')});
  await n.getByText('Stocky – Error Alerts', {exact: true}).last().click(); await n.waitForTimeout(1000); await clean(n);
  await shot(n, 's3_wf_settings1', {err: '[data-test-id="workflow-settings-error-workflow"]', save: '[data-test-id="workflow-settings-save-button"]'});
  await n.click('[data-test-id="workflow-settings-save-button"]'); await n.waitForTimeout(2500);
  await n.close();
  const p = b.contexts()[0].pages().find((x) => x.url().includes('n8n.cloud'))!;
  for (const id of [UI, ...REST]) {
    const d = ((await n8n(p, 'GET', `/workflows/${id}`)) as any).json.data;
    if (d.settings?.errorWorkflow !== ERR) {
      const r: any = await n8n(p, 'PATCH', `/workflows/${id}`, {name: d.name, nodes: d.nodes, connections: d.connections, settings: {...d.settings, errorWorkflow: ERR}, versionId: d.versionId});
      console.log('set via API', d.name, r.status);
    } else console.log('already set', d.name);
  }
  await b.close();
})();
