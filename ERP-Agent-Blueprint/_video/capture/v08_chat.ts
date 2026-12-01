// Live run: open the workflow, open chat (new session), ask a question, capture a burst + the answer.
// usage: npx tsx capture/v08_chat.ts <tag> <question...> [--keep]
import fs from 'fs';
import {open, shot, peek, gotoWf, node} from './v08_util';
import {prep} from './snap';
const BOT = '[data-test-id=chat-message-bot], .chat-message-from-bot';
const NODES = ['When chat message received', 'AI Agent', 'Anthropic Chat Model', 'Simple Memory', 'get_products_and_stock', 'get_reorder_rules', 'get_supplier_info', 'get_weather', 'get_exchange_rates', 'get_public_holidays'];
(async () => {
  const args = process.argv.slice(2); const keep = args.includes('--keep');
  const [tag, ...qs] = args.filter((a) => a !== '--keep'); const q = qs.join(' ');
  const {p} = await open();
  if (!keep) {
    await gotoWf(p);
    await p.getByText('Open chat', {exact: true}).first().click({force: true}).catch((e) => console.log('noclick', String(e).slice(0, 80))); await p.waitForTimeout(3000); if (!(await p.locator('[data-test-id=chat-input]').first().isVisible())) { await p.mouse.click(980, 1009); await p.waitForTimeout(3000); }
  } else await prep(p);
  await shot(p, `${tag}_open`, {});
  const ta = p.locator('[data-test-id=chat-input]').first();
  await ta.click(); await ta.type(q, {delay: 25}); await p.waitForTimeout(400);
  await shot(p, `${tag}_typed`, {input: '[data-test-id=chat-input]'}, true);
  const before = await p.evaluate((s) => document.querySelectorAll(s).length, BOT);
  await p.keyboard.press('Enter');
  const T: Record<string, string> = {}; for (const n of NODES) T[n] = node(n);
  const t0 = Date.now();
  for (let i = 0; i < 200; i++) {
    await p.waitForTimeout(1500);
    if (i < 30 && i % 2 === 0) await shot(p, `${tag}_run${String(i).padStart(2, '0')}`, T);
    const done = await p.evaluate(({s, b}) => { const a = document.querySelectorAll(s); return a.length > b && /guidance, not truth|Please check/i.test(a[a.length - 1].textContent || ''); }, {s: BOT, b: before});
    if (done) break;
  }
  console.log('took', Math.round((Date.now() - t0) / 1000), 's');
  await p.waitForTimeout(3000);
  const ans = await p.evaluate((s) => { const a = document.querySelectorAll(s); return (a[a.length - 1] as HTMLElement)?.innerText?.trim() ?? ''; }, BOT);
  fs.writeFileSync(`work/v08/answer_${tag}.txt`, ans);
  console.log(`=== ${tag} answer:\n${ans}`);
  await shot(p, `${tag}_done`, {agent: node('AI Agent')});
  await peek(p, tag);
  process.exit(0);
})();
