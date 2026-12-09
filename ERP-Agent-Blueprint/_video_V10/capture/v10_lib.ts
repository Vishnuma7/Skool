// Video 10 capture helpers: Odoo + n8n pages in the logged-in capture Chrome, with every personal detail masked.
import {execFileSync} from 'child_process';
import {Page} from 'playwright-core';
import {connect} from './cdp';
import {prep, shot as snapShot} from './snap';
export const ODOO = 'https://brightleaf-supplies.odoo.com';
export const N8N = 'https://brightleaf.app.n8n.cloud';
export const page = async (host: string) => {
  const b = await connect();
  const ctx = b.contexts()[0];
  const p = ctx.pages().find((x) => x.url().includes(host)) ?? (await ctx.newPage());
  return {b, p};
};
/** Replace real identities with the course persona, everywhere in text nodes and input values. */
export const mask = (p: Page) => p.evaluate(() => {
  const R: [RegExp, string][] = [[/vishnuma967@gmail\.com/gi, 'sarah.mitchell@brightleafsupplies.com'], [/[A-Za-z0-9._%+-]+@experidium\.com/gi, 'sarah.mitchell@brightleafsupplies.com'], [/adithyan[^\s,]*/gi, 'Sarah'],
    [/experidium/gi, 'BrightLeaf'], [/vishnu\s*m\s*a/gi, 'Sarah Mitchell']];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n: Node | null;
  while ((n = w.nextNode())) { let t = n.textContent || ''; for (const [a, b] of R) t = t.replace(a, b); if (t !== n.textContent) n.textContent = t; }
  // Odoo Security tab: hide the whole "Devices" row (device list shows city / IP)
  [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.textContent || '').trim() === 'Devices').forEach((lab) => {
    let a: HTMLElement | null = lab as HTMLElement;
    while (a && !(a.querySelector && [...a.querySelectorAll('button')].some((x) => /Log out/.test(x.textContent || '')))) a = a.parentElement;
    if (a) { // a = smallest ancestor holding the device cards; hide label + cards (its children that are not the API-key area)
      [...a.children].forEach((c) => { const t = c.textContent || ''; if (/Devices|Log out|Check if they are yours/.test(t) && !/API Keys|Passkeys|Two-factor/.test(t)) (c as HTMLElement).style.visibility = 'hidden'; });
    }
  });
  document.querySelectorAll('.modal button').forEach((x) => { if (/Log out from all devices/.test(x.textContent || '')) (x as HTMLElement).style.visibility = 'hidden'; });
  const w2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let m: Node | null;
  while ((m = w2.nextNode())) if (/\b\d{1,3}(\.\d{1,3}){3}\b/.test(m.textContent || '')) m.textContent = (m.textContent || '').replace(/\b\d{1,3}(\.\d{1,3}){3}\b/g, '');
  document.querySelectorAll('input').forEach((i) => { let v = i.value; for (const [a, b] of R) v = v.replace(a, b); if (v !== i.value) i.value = v; });
});
export const clean = async (p: Page) => { await prep(p); await mask(p); await p.mouse.move(1919, 1079); };
export const shot = async (p: Page, name: string, targets: Record<string, string> = {}) => {
  await p.bringToFront().catch(() => {});
  await mask(p);
  const r = await snapShot(p, name, targets);
  try { execFileSync('bin/ffmpeg.exe', ['-v', 'error', '-y', '-i', `public/cap/${name}.png`, '-vf', 'scale=1280:-1', `work/recon/${name}.jpg`]); } catch {}
  return r;
};
export const recon = async (p: Page, name: string) => {
  await mask(p);
  await p.screenshot({path: `work/recon/${name}.jpg`, type: 'jpeg', quality: 70});
  console.log('recon', name, p.url());
};
/** An n8n tab for REST calls (opens one if none is open). */
export const n8nTab = async (b: import('playwright-core').Browser) => {
  const ctx = b.contexts()[0];
  let p = ctx.pages().find((x) => x.url().includes('n8n.cloud'));
  if (!p) { p = await ctx.newPage(); await p.goto(`${N8N}/home/workflows`); await p.waitForTimeout(5000); }
  return p;
};
