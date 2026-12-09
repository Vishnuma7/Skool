// Step 4 go-live: workflow list (only Error Alerts published) -> Publish "Stocky – Daily Reorder Check" in the UI ->
// publish Risk Check, Monday Report and Chat via the API -> list with everything published. Switched OFF again afterwards
// by `npx tsx capture/v10_publish.ts <id> off` (all but Error Alerts, which the error demo still needs).
import {connect, n8n} from './cdp';
import {N8N, mask} from './v10_lib';
import {shot} from './v05_lib';
import {prep} from './snap';
import {V10, onlyV10} from './v10_wflist';
const clean = async (p: any) => { await prep(p); await p.mouse.move(1919, 1079); };
const REORDER = 'MsVviI0NPAB4qRI7', OTHERS = ['AT07Nwf58VOu8t4X', 'UPfBinTcjatIXXfQ', 'u413JeQfKx6eATIV'];
(async () => {
  const b = await connect(); const ctx = b.contexts()[0];
  const list = async (name: string) => {
    const n = await ctx.newPage(); await n.goto(`${N8N}/home/workflows`); await n.waitForTimeout(6000); await clean(n);
    await n.evaluate(onlyV10, V10); await mask(n);
    await shot(n, name, Object.fromEntries(V10.map((w, i) => [`w${i}`, `js:[...document.querySelectorAll('[data-test-id="resources-list-item"]')].find(c => c.textContent.trim().startsWith(${JSON.stringify(w)}) && c.style.display !== 'none')`])));
    await n.close();
  };
  await list('s4_list_before');
  const n = await ctx.newPage(); await n.goto(`${N8N}/workflow/${REORDER}`); await n.waitForTimeout(6000); await clean(n);
  const pub = `js:[...document.querySelectorAll('button')].find(b => b.offsetParent && b.textContent.trim() === 'Publish')`;
  await shot(n, 's4_publish0', {publish: pub});
  await n.locator('button').filter({hasText: /^Publish$/}).first().click(); await n.waitForTimeout(2500); await clean(n);
  await shot(n, 's4_publish1', {dialog: '[role=dialog], .el-dialog'});
  const confirm = n.locator('[role=dialog] button, .el-dialog button').filter({hasText: /^Publish$/});
  if (await confirm.count()) { await confirm.last().click(); await n.waitForTimeout(3000); }
  await clean(n); await shot(n, 's4_published', {state: `js:[...document.querySelectorAll('*')].filter(e => e.children.length === 0 && e.offsetParent && /^(Published|Active)$/.test(e.textContent.trim())).pop()`});
  await n.close();
  const p = ctx.pages().find((x) => x.url().includes('n8n.cloud'))!;
  for (const id of OTHERS) {
    const d = ((await n8n(p, 'GET', `/workflows/${id}`)) as any).json.data;
    const r: any = await n8n(p, 'POST', `/workflows/${id}/activate`, {versionId: d.versionId});
    console.log('published', d.name, r.status, r.json?.message ?? '');
  }
  const d0 = ((await n8n(p, 'GET', `/workflows/${REORDER}`)) as any).json.data; console.log('reorder active:', d0.active);
  await list('s4_list_after');
  await b.close();
})();
