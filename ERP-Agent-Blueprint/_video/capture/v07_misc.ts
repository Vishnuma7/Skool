// Workflow Settings (timezone), the finished run (execution 17, frozen canvas with ticks), and the Supplier Map sheet.
import {open, setWf, gotoWf, shot, peek, byText, node, WF} from './v07_util';
import {connect} from './cdp';
import {prep} from './snap';
import {prepSheets, snapSheet, measure, goto as sgoto} from './sheets';
import {NODES} from './v07_build';
(async () => {
  const which = process.argv.slice(2);
  const {p} = await open();
  if (!which.length || which.includes('settings')) {
    await setWf(p, undefined, false); await gotoWf(p);
    await p.locator('[data-test-id=workflow-menu]').first().click(); await p.waitForTimeout(1200);
    await shot(p, 's2_menu', {settings: byText('Settings', '[data-test-id=workflow-menu-item-settings], li, span')}, true);
    await p.locator('[data-test-id=workflow-menu-item-settings]').first().click().catch(async () => { await p.getByText('Settings', {exact: true}).first().click(); });
    await p.getByText('Timezone', {exact: false}).first().waitFor({timeout: 30000}); await p.waitForTimeout(2000);
    await shot(p, 's2_settings', {tz: byText('Timezone', 'label, span, div'), save: byText('Save', 'button')});
    await peek(p, 's2_settings');
    await p.keyboard.press('Escape'); await p.waitForTimeout(800);
  }
  if (!which.length || which.includes('run')) {
    await setWf(p, undefined, true); // same as the real run
    await p.goto(`https://brightleaf.app.n8n.cloud/workflow/${WF()}/executions/17`, {waitUntil: 'domcontentloaded'});
    await p.waitForTimeout(20000); await prep(p); await p.waitForTimeout(3000);
    await shot(p, 's5_run_exec', Object.fromEntries(NODES.map((n) => [n.name, node(n.name)])));
    await peek(p, 's5_run_exec');
  }
  if (!which.length || which.includes('sheet')) {
    const b = await connect();
    const g = b.contexts()[0].pages().find((x) => x.url().includes('docs.google.com/spreadsheets/d/'))!;
    await g.bringToFront(); await prepSheets(g);
    await g.getByText('Supplier Map', {exact: true}).first().click(); await g.waitForTimeout(1500);
    // close Gemini side panel + its tip, then auto-fit columns A:C (double-click the header borders)
    for (const sel of ['button[aria-label="Close"]', 'div[aria-label="Close"]', '[aria-label="Close Gemini"]']) { const c = g.locator(sel); for (let i = 0; i < await c.count(); i++) await c.nth(i).click({timeout: 2000}).catch(() => {}); }
    await g.mouse.click(1238, 90).catch(() => {}); await g.waitForTimeout(1200);
    for (const x of [146, 247, 348]) { await g.mouse.dblclick(x, 153); await g.waitForTimeout(800); }
    await g.waitForTimeout(800);
    const r = await measure(g, {hdr: 'A1:C1', glp: 'A6:C6', oil: 'A8:C8', ids: 'C2:C11'});
    await sgoto(g, 'E14');
    await snapSheet(g, 's4_sheet_map', r);
    await g.screenshot({path: 'work/v07/peek_s4_sheet_map.png', scale: 'css'});
  }
  process.exit(0);
})();
