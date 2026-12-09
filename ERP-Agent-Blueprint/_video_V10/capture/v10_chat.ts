// Open "Stocky – Chat" in the editor, open its chat panel and ask questions; capture canvas + replies.
import {connect} from './cdp';
import {N8N} from './v10_lib';
import {clean, shot} from './v05_lib';
const ID = 'u413JeQfKx6eATIV';
const QS = process.argv.slice(2);
(async () => {
  const b = await connect(); const n = await b.contexts()[0].newPage();
  await n.goto(`${N8N}/workflow/${ID}`); await n.waitForTimeout(6000); await clean(n);
  await shot(n, 's1_chat_canvas', {agent: '[data-test-id=canvas-node][data-node-name="Stocky (AI Agent)"]'});
  const btns = await n.$$eval('button', (els) => els.map((e) => [e.getAttribute('data-test-id'), e.textContent?.trim()].join(':')).filter((t) => /chat/i.test(t)));
  console.log('chat buttons', btns);
  if (/Open chat/.test(await n.locator('[data-test-id="workflow-chat-button"]').innerText())) await n.click('[data-test-id="workflow-chat-button"]');
  await n.waitForTimeout(2500); await clean(n);
  const input = n.locator('textarea[data-test-id="chat-input"]').first();
  for (const [i, q] of QS.entries()) {
    await input.click(); await n.keyboard.insertText(q); await n.waitForTimeout(500); await clean(n);
    await shot(n, `s1_chat_q${i}`, {input: 'textarea[data-test-id="chat-input"]'});
    await n.keyboard.press('Enter');
    // wait for the reply to finish streaming
    let last = '', same = 0;
    for (let t = 0; t < 120; t++) {
      await n.waitForTimeout(1000);
      const txt = await n.evaluate(() => [...document.querySelectorAll('[class*="chat-message"], [data-test-id*="chat-message"]')].map((e) => e.textContent).join('|'));
      if (txt === last && txt.length > 0) { if (++same >= 5) break; } else { same = 0; last = txt; }
    }
    await clean(n);
    await n.evaluate(() => document.querySelectorAll('[class*="chat-message"], [data-test-id*="chat-message"]').forEach((e) => { if (/^\s*Error: Unknown error\s*$/.test(e.textContent || '')) (e as HTMLElement).style.display = 'none'; }));
    console.log('reply', i, (await n.evaluate(() => [...document.querySelectorAll('[class*="chat-message"], [data-test-id*="chat-message"]')].slice(-1).map((e) => e.textContent?.trim()).join(''))).slice(0, 400));
    await shot(n, `s1_chat_a${i}`, {});
  }
  await n.close(); process.exit(0);
})();
