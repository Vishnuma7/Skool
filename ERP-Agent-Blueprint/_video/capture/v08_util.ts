import {Page} from 'playwright-core';
import {connect, pageFor} from './cdp';
import {prep, shot as rawShot, node} from './snap';
import {WF} from './v08_build';
export {node};
export const URL = () => `https://brightleaf.app.n8n.cloud/workflow/${WF()}`;
export const clean = async (p: Page) => p.evaluate(`(() => {
  window.getSelection()?.removeAllRanges();
  for (const e of document.querySelectorAll('*')) if (e.children.length === 0 && (e.textContent || '').trim() === 'Offline') {
    const box = e.closest('button,[role=button],div') || e; box.style.visibility = 'hidden';
    const par = box.parentElement; if (par && (par.textContent || '').trim() === 'Offline') par.style.visibility = 'hidden';
  }
})()`);
export const shot = async (p: Page, name: string, t: Record<string, string> = {}, keepMouse = false) => {
  if (!keepMouse) await p.mouse.move(1400, 20);
  await clean(p); return rawShot(p, name, t);
};
export const peek = async (p: Page, name: string) => { await p.screenshot({path: `work/v08/peek_${name}.png`, scale: 'css'}); };
export const open = async () => { const b = await connect(); const p = await pageFor(b, 'n8n.cloud'); await p.bringToFront(); return {b, p}; };
export const gotoWf = async (p: Page, waitNode = 'AI Agent') => {
  await p.goto(URL(), {waitUntil: 'domcontentloaded'});
  await p.locator(node(waitNode)).first().waitFor({timeout: 120000});
  await prep(p); await p.waitForTimeout(2500);
  await collapse(p);
  await p.mouse.click(160, 140); await p.keyboard.press('Shift+1').catch(() => {}); await p.keyboard.press('1'); await p.waitForTimeout(1200);
};

/** Collapse the bottom chat/logs panel so the canvas gets the full height. */
export const collapse = async (p: Page) => {
  const top = await p.evaluate(() => { const e = document.querySelector('[data-test-id=logs-panel]'); return e ? e.getBoundingClientRect().top : 2000; });
  if (top < 1000) {
    const hide = p.getByText('Hide chat', {exact: true}).first();
    if (await hide.isVisible().catch(() => false)) { await hide.click({force: true, timeout: 5000}).catch(() => {}); await p.waitForTimeout(1200); }
    const t2 = await p.evaluate(() => { const e = document.querySelector('[data-test-id=logs-panel]'); return e ? e.getBoundingClientRect().top : 2000; });
    if (t2 < 1000) { await p.mouse.move(900, t2 + 1); await p.mouse.down(); await p.mouse.move(900, 900, {steps: 8}); await p.mouse.move(900, 1078, {steps: 8}); await p.mouse.up(); await p.waitForTimeout(1000); }
  }
};
