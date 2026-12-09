// Free lesson · Meet Stocky, live (part 1): canvas, chat question, live run, reply. Real run on the demo workflow.
import {open, N8N, clean, shot} from './v05_lib';
import {node} from './snap';
import * as fs from 'fs';

const {main} = JSON.parse(fs.readFileSync('work/wf_ids.json', 'utf8'));
const Q1 = "What's running low and who should I order from?";
const N = (n: string) => node(n);
const NODES = {trigger: N('When chat message received'), agent: N('Stocky (AI Agent)'), claude: N('Claude'),
  products: N('get_products_and_stock'), rules: N('get_reorder_rules'), suppliers: N('get_supplier_info'),
  log: N('log_decision'), gmail: N('Ask Sarah to approve (Gmail)'), rfq: N('create_rfq_in_odoo')};
const CHAT = {input: '[data-test-id="chat-input"] textarea, textarea[placeholder*="message" i]', panel: `js:(document.querySelector('[data-test-id="chat-input"]')||{}).closest ? document.querySelector('[data-test-id="chat-input"]').closest('[class*="chat" i]') : null`};

(async () => {
  const p = await open(); await p.bringToFront();
  await p.goto(`${N8N}/workflow/${main}`); await p.waitForTimeout(6000); await clean(p);
  await p.evaluate(`(() => { const b = document.querySelector('[data-test-id="zoom-to-fit"]'); if (b) b.click(); })()`); await p.waitForTimeout(800); // fit view
  await clean(p);
  await shot(p, 'k_canvas', NODES);
  // open the chat
  await p.keyboard.press('Escape');
  await p.evaluate(`document.querySelector('[data-test-id="execute-workflow-button-When chat message received"]').click()`); await p.waitForTimeout(2500);
  await clean(p);
  // bottom panel: top edge at y=430, chat column 1150 px wide (n8n remembers these sizes)
  const list = async () => p.evaluate(`[...document.querySelectorAll('[class*="_resizer_"]')].map(e => { const r = e.getBoundingClientRect(); return {k: (String(e.className).match(/_(top|right|left|bottom)_/)||[])[1], x: r.x, y: r.y, w: r.width, h: r.height}; }).filter(o => o.w > 0 && o.h > 0)`) as Promise<any[]>;
  const slow = async (x0: number, y0: number, x1: number, y1: number) => {
    await p.mouse.move(x0, y0); await p.waitForTimeout(150); await p.mouse.down(); await p.waitForTimeout(150);
    for (let i = 1; i <= 30; i++) { await p.mouse.move(x0 + (x1 - x0) * i / 30, y0 + (y1 - y0) * i / 30); await p.waitForTimeout(15); }
    await p.mouse.up(); await p.waitForTimeout(700);
  };
  let hs = await list();
  const top = hs.find((h) => h.k === 'top' && h.w > 1000);
  if (top) await slow(top.x + top.w / 2, top.y + top.h / 2, top.x + top.w / 2, 430);
  hs = await list();
  const right = hs.filter((h) => h.k === 'right' && h.x > 300).sort((a, b) => a.x - b.x)[0];
  if (right) await slow(right.x + right.w / 2, right.y + 100, 1150, right.y + 100);
  await p.evaluate(`(() => { const b = document.querySelector('[data-test-id="zoom-to-fit"]'); if (b) b.click(); })()`); await p.waitForTimeout(900);
  await clean(p);
  await shot(p, 'k_chat_open', {...NODES, input: CHAT.input});
  await p.locator(CHAT.input).first().click();
  await p.keyboard.type(Q1, {delay: 25});
  await clean(p);
  await shot(p, 'k_q1_typed', {...NODES, input: CHAT.input});
  await p.keyboard.press('Enter');
  await p.waitForTimeout(3200);
  await shot(p, 'k_q1_running', NODES);
  // wait for the reply table
  const t0 = Date.now();
  while (Date.now() - t0 < 120000) {
    await p.waitForTimeout(2000);
    const txt = String(await p.evaluate(`(document.querySelector('[class*="chat" i][class*="messages" i]')||document.body).innerText`));
    if (/approval\?|for your approval|reorder point\./i.test(txt.slice(txt.lastIndexOf(Q1)))) break;
  }
  await p.waitForTimeout(2500); await clean(p);
  await shot(p, 'k_q1_reply', {...NODES, table: `js:[...document.querySelectorAll('table')].pop()`, input: CHAT.input});
  console.log((await p.evaluate(`(document.querySelector('[class*="chat" i][class*="messages" i]')||document.body).innerText.slice(-900)`)));
  process.exit(0);
})();
