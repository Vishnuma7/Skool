import fs from 'fs';
import {Page} from 'playwright-core';
import {connect, pageFor, n8n} from './cdp';
import {prep, shot as rawShot, byText, node} from './snap';
import {buildWorkflow} from './v07_build';
export {byText, node};
export const WF = () => fs.readFileSync('work/v07/wf_id.txt', 'utf8').trim();
export const URL = () => `https://brightleaf.app.n8n.cloud/workflow/${WF()}`;
export const clean = async (p: Page) => p.evaluate(`(() => {
  window.getSelection()?.removeAllRanges();
  for (const e of document.querySelectorAll('*')) if (e.children.length === 0 && (e.textContent || '').trim() === 'Offline') {
    const box = e.closest('button,[role=button],div') || e; box.style.visibility = 'hidden';
    const par = box.parentElement; if (par && (par.textContent || '').trim() === 'Offline') par.style.visibility = 'hidden';
  }
})()`);
export const shot = async (p: Page, name: string, t: Record<string, string> = {}, keepMouse = false) => {
  if (!keepMouse) await p.mouse.move(1500, 160);
  await clean(p); return rawShot(p, name, t);
};
export const peek = async (p: Page, name: string) => { await p.screenshot({path: `work/v07/peek_${name}.png`, scale: 'css'}); };
export const open = async () => { const b = await connect(); const p = await pageFor(b, 'n8n.cloud'); await p.bringToFront(); return {b, p}; };
/** PATCH the workflow to contain nodes up to `upto` (build order). */
export const setWf = async (p: Page, upto?: string, pin = true, extra?: (wf: any) => void) => {
  const cur: any = (await n8n(p, 'GET', `/workflows/${WF()}`) as any).json.data;
  const body: any = buildWorkflow(upto, pin);
  // keep positions stable
  extra?.(body);
  const r: any = await n8n(p, 'PATCH', `/workflows/${WF()}`, {name: cur.name, ...body, settings: cur.settings, versionId: cur.versionId});
  console.log('setWf', upto ?? 'ALL', r.status, r.json?.message ?? '');
};
export const gotoWf = async (p: Page, waitNode = 'Every Morning 8am') => {
  await p.goto(URL(), {waitUntil: 'domcontentloaded'});
  await p.locator(node(waitNode)).first().waitFor({timeout: 120000});
  await prep(p); await p.waitForTimeout(2500);
  await fit(p);
};
export const fit = async (p: Page) => {
  await p.mouse.click(1500, 700); await p.keyboard.press('Shift+1').catch(() => {}); await p.keyboard.press('1'); await p.waitForTimeout(1200);
};
export const openNode = async (p: Page, name: string) => {
  await p.locator(node(name)).first().dblclick(); await p.locator('[data-test-id=ndv]').first().waitFor({timeout: 60000});
  await p.waitForTimeout(2500);
};
export const closeNdv = async (p: Page) => {
  await p.click('[data-test-id=ndv-close-button]').catch(async () => { await p.keyboard.press('Escape'); });
  await p.waitForTimeout(1200);
};
/** Click "Execute step" inside the open NDV and wait until output items show. */
export const execStep = async (p: Page, ms = 60000) => {
  await p.locator('[data-test-id=ndv]').getByRole('button', {name: /Execute step/i}).first().click();
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    await p.waitForTimeout(2500);
    const ok = await p.evaluate(`(() => { const o = document.querySelector('[data-test-id=output-panel]'); return !!o && /item/.test(o.textContent || '') && !/Executing/.test(o.textContent || ''); })()`);
    if (ok) break;
  }
  await p.waitForTimeout(1500);
};
/** Switch the output panel display mode: 'table' | 'json' | 'schema' */
export const outMode = async (p: Page, mode: string) => {
  await p.locator(`[data-test-id=output-panel] [data-test-id=ndv-run-data-display-mode] >> text=${mode[0].toUpperCase() + mode.slice(1)}`).first().click().catch(async () => {
    await p.locator('[data-test-id=output-panel]').getByText(mode[0].toUpperCase() + mode.slice(1), {exact: true}).first().click();
  });
  await p.waitForTimeout(1500);
};
export const rename = async (p: Page, title: string) => {
  await p.locator('[data-test-id=node-title-container]').first().click(); await p.waitForTimeout(500);
  await p.keyboard.press('Meta+a'); await p.keyboard.type(title, {delay: 40}); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
};
export const testIds = async (p: Page, re = /.*/) => console.log(await p.evaluate(`[...document.querySelectorAll('[data-test-id]')].map(e => e.getAttribute('data-test-id')).filter((v, i, a) => a.indexOf(v) === i && ${re}.test(v)).join(' ')`));
