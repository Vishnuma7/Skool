// Section 5 live run with a big chat/logs panel. usage: npx tsx capture/v08_s5run.ts <tag> <newSession 0|1> <question...>
import fs from 'fs';
import {Page} from 'playwright-core';
import {open, shot, peek, gotoWf, node} from './v08_util';
import {prep} from './snap';
const BOT = '[data-test-id=chat-message-bot], .chat-message-from-bot';
const rect = (p: Page, sel: string) => p.evaluate((s) => { const r = document.querySelector(s)!.getBoundingClientRect(); return {x: r.x, y: r.y, w: r.width, h: r.height}; }, sel);
const drag = async (p: Page, x0: number, y0: number, x1: number, y1: number) => {
  await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, {steps: 8}); await p.mouse.move(x1, y1, {steps: 8}); await p.mouse.up(); await p.waitForTimeout(800);
};
export const layout = async (p: Page, top: number, chatW: number, ovW: number) => {
  const lp = await rect(p, '[data-test-id=logs-panel]'); await drag(p, 900, lp.y + 1, 900, top);
  const c = await rect(p, '[data-test-id=canvas-chat]'); await drag(p, c.x + c.w - 1, c.y + 200, 42 + chatW, c.y + 200);
  const o = await rect(p, '[data-test-id=logs-overview]'); await drag(p, o.x + o.w - 2, o.y + 200, o.x + ovW, o.y + 200);
};
(async () => {
  const [tag, fresh, ...qs] = process.argv.slice(2); const q = qs.join(' ');
  const {p} = await open();
  if (fresh === '1') {
    await gotoWf(p);
    await p.getByText('Open chat', {exact: true}).first().click({force: true}).catch(() => {}); await p.waitForTimeout(3000);
    await p.click('[data-test-id=refresh-session-button]').catch(() => {}); await p.waitForTimeout(1500);
    await p.getByRole('button', {name: /^(Reset|Yes|Confirm|Start new)/i}).first().click({timeout: 2000}).catch(() => {}); await p.waitForTimeout(1000);
    await layout(p, 300, 760, 520);
  } else await prep(p);
  const reshoot = q === 'RESHOOT';
  if (!reshoot) {
  await shot(p, `${tag}_open`, {chat: '[data-test-id=canvas-chat]', input: '[data-test-id=chat-input]'});
  const ta = p.locator('[data-test-id=chat-input]').first();
  await ta.click(); await ta.type(q, {delay: 25}); await p.waitForTimeout(400);
  await shot(p, `${tag}_typed`, {input: '[data-test-id=chat-input]'}, true);
  const before = await p.evaluate((s) => document.querySelectorAll(s).length, BOT);
  await p.keyboard.press('Enter');
  const t0 = Date.now();
  for (let i = 0; i < 200; i++) {
    await p.waitForTimeout(1000);
    if (i < 40) await shot(p, `${tag}_run${String(i).padStart(2, '0')}`, {agent: node('AI Agent'), overview: '[data-test-id=logs-overview-body]'});
    const done = await p.evaluate(({s, b}) => { const a = document.querySelectorAll(s); return a.length > b && /Please check before acting/i.test(a[a.length - 1].textContent || ''); }, {s: BOT, b: before});
    if (done) break;
  }
  console.log('took', Math.round((Date.now() - t0) / 1000), 's');
  await p.waitForTimeout(3000);
  const ans = await p.evaluate((s) => { const a = document.querySelectorAll(s); return (a[a.length - 1] as HTMLElement)?.innerText?.trim() ?? ''; }, BOT);
  fs.writeFileSync(`work/v08/answer_${tag}.txt`, ans);
  console.log(ans);
  }
  // scroll the chat so the last answer starts at the top, then page through it
  const body = '[data-test-id=canvas-chat-body]';
  const scroller = `(() => { let e = document.querySelector('${body}'); const all = [e, ...e.querySelectorAll('*')]; return all.find(x => x.scrollHeight > x.clientHeight + 20 && getComputedStyle(x).overflowY !== 'visible') || e; })()`;
  const start = await p.evaluate(`(() => { const s = ${scroller}; const a = document.querySelectorAll('${BOT}'); const m = a[a.length - 1]; return m.getBoundingClientRect().top - s.getBoundingClientRect().top + s.scrollTop - 12; })()`) as number;
  for (let k = 0; k < 8; k++) {
    const done = await p.evaluate(`(() => { const s = ${scroller}; s.scrollTop = ${start} + ${k} * 420; return s.scrollTop + s.clientHeight >= s.scrollHeight - 2 ? 1 : 0; })()`);
    await p.waitForTimeout(600);
    const tbl = await p.evaluate(`(() => { const a = document.querySelectorAll('${BOT}'); const m = a[a.length - 1]; const out = {}; m.querySelectorAll('tr, p, li, h1, h2, h3, strong').forEach((e, i) => { const r = e.getBoundingClientRect(); out[(e.tagName + i + ' ' + e.textContent.trim().slice(0, 50))] = {x: r.x, y: r.y, w: r.width, h: r.height}; }); return out; })()`);
    fs.writeFileSync(`public/cap08/${tag}_ans${k}.items.json`, JSON.stringify(tbl, null, 1));
    await shot(p, `${tag}_ans${k}`, {chat: '[data-test-id=canvas-chat]', overview: '[data-test-id=logs-overview]', details: '[data-test-id=log-details]'});
    if (done) break;
  }
  // logs overview list (rows)
  const rows = await p.evaluate(() => [...document.querySelectorAll('[data-test-id=logs-overview-body] [role=treeitem], [data-test-id=logs-overview-body] [class*=treeItem], [data-test-id=logs-overview-body] [class*=row]')].map((e) => { const r = e.getBoundingClientRect(); return {t: (e.textContent || '').trim().slice(0, 40), x: r.x, y: r.y, w: r.width, h: r.height}; }));
  fs.writeFileSync(`public/cap08/${tag}_rows.json`, JSON.stringify(rows, null, 1));
  await peek(p, `${tag}_final`);
  process.exit(0);
})();
