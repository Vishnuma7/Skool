// Video 5 capture helpers (n8n). Shots are 3840x2160 + element rects (see snap.ts); every shot also gets a small preview jpg.
import {execFileSync} from 'child_process';
import {Page} from 'playwright-core';
import {connect} from './cdp';
import {prep, shot as snapShot} from './snap';
export const N8N = 'https://brightleaf.app.n8n.cloud';
export const open = async () => {
  const b = await connect();
  const ctx = b.contexts()[0];
  const p = ctx.pages().find((x) => x.url().includes('n8n.cloud')) ?? (await ctx.newPage());
  return p;
};
/** n8n chrome we never want on screen: migration banner, "talk to your agents" tip, toasts. */
export const N8N_CSS = `[data-test-id=banner-stack], .banner, [class*="banner"]:has(a[href*="migration"]),
 .el-notification, [data-test-id*="tooltip"], .n8n-callout:has(.n8n-callout-close), [class*="_popover"]:has(button), .el-popover{display:none!important}`;
export const clean = async (p: Page) => {
  await prep(p);
  await p.addStyleTag({content: N8N_CSS}).catch(() => {});
  for (const t of ['Got it', 'Dismiss', 'Not now']) {
    const g = p.getByRole('button', {name: t, exact: true});
    if (await g.count().catch(() => 0)) await g.first().click({timeout: 1500}).catch(() => {});
  }
  await p.mouse.move(1919, 1079);
};
export const shot = async (p: Page, name: string, targets: Record<string, string> = {}) => {
  await p.bringToFront().catch(() => {});
  const r = await snapShot(p, name, targets);
  try { execFileSync('bin/ffmpeg.exe', ['-v', 'error', '-y', '-i', `public/cap/${name}.png`, '-vf', 'scale=1280:-1', `work/recon/${name}.jpg`]); } catch {}
  return r;
};
export const sleep = (p: Page, ms: number) => p.waitForTimeout(ms);
