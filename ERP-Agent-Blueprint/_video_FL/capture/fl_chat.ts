// Free lesson: send one message in the n8n editor chat of the demo workflow and print Stocky's reply.
// Usage: npx tsx capture/fl_chat.ts "message" [--new]   (--new = reload the workflow first, i.e. a fresh chat session)
import {open, N8N, clean} from './v05_lib';
import * as fs from 'fs';

const MSG = process.argv[2];
const FRESH = process.argv.includes('--new');
const {main} = JSON.parse(fs.readFileSync('work/wf_ids.json', 'utf8'));

(async () => {
  const p = await open(); await p.bringToFront();
  if (FRESH || !p.url().includes(main)) { await p.goto(`${N8N}/workflow/${main}`); await p.waitForTimeout(5000); await clean(p); }
  const input = p.locator('[data-test-id="chat-input"] textarea, textarea[placeholder*="message" i]').first();
  if (!(await input.isVisible().catch(() => false))) {
    await p.keyboard.press('Escape'); await p.evaluate(`document.querySelector('[data-test-id="execute-workflow-button-When chat message received"]').click()`); await p.waitForTimeout(2000);
  }
  const before = await p.locator('.chat-message, [class*="chatMessage"], [data-test-id*="chat-message"]').count();
  await input.fill(MSG); await p.keyboard.press('Enter');
  const t0 = Date.now();
  // wait for the run to finish: a new bot message appears and stays stable
  let last = '', stable = 0;
  const grab = `(() => { const el = document.querySelector('[class*="chat" i][class*="messages" i]') || document.body; return el.innerText; })()`;
  while (Date.now() - t0 < 300000) {
    await p.waitForTimeout(2500);
    const all = String(await p.evaluate(grab));
    const txt = all.slice(all.lastIndexOf(MSG) + MSG.length).trim();
    if (txt.length > 20 && txt === last) { if (++stable >= 3) break; } else stable = 0;
    last = txt;
  }
  console.log(`(${((Date.now() - t0) / 1000).toFixed(1)} s)\n` + last);
  process.exit(0);
})();
