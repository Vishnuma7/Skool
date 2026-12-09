// Free lesson · Meet Stocky, live (part 2): "Draft the PO for the gloves." -> Gmail approval -> Approve -> Odoo RFQ -> sheet row.
// Continues the chat left open by fl_cap_demo1.ts. Real run; Gmail / Google identity masked (GMASK), Odoo via OMASK.
import {connect} from './cdp';
import {prep} from './snap';
import {open, clean, shot} from './v05_lib';
import {node} from './snap';
import {GMASK} from './fl_cap_sheet';
import {BASE, OMASK} from './v05_odoo_a';

const Q2 = 'Draft the PO for the gloves.';
const N = (n: string) => node(n);
const NODES = {trigger: N('When chat message received'), agent: N('Stocky (AI Agent)'), claude: N('Claude'),
  products: N('get_products_and_stock'), rules: N('get_reorder_rules'), suppliers: N('get_supplier_info'),
  log: N('log_decision'), gmail: N('Ask Sarah to approve (Gmail)'), rfq: N('create_rfq_in_odoo')};
const INPUT = '[data-test-id="chat-input"] textarea, textarea[placeholder*="message" i]';
// Gmail: keep only the conversation readable; hide the label list counts and the side panels
const GMAIL_CSS = `.aim .bsU, .nU .bsU {visibility:hidden!important} .brC-aT5-aOt-Jw, .bAw, .aT5-aOt-I-JX-Jw {display:none!important}`;

(async () => {
  const b = await connect(); const ctx = b.contexts()[0];
  const p = await open(); await p.bringToFront(); await clean(p);
  const apiExec = async () => p.evaluate(String.raw`(async () => { const h = {'browser-id': localStorage.getItem('n8n-browserId') || ''};
    const l = await (await fetch('/rest/executions?limit=3', {headers: h})).json(); return (l.data.results || l.data).map(i => [i.id, i.status, i.workflowName]); })()`) as Promise<[string, string, string][]>;
  await p.locator(INPUT).first().click();
  await p.keyboard.type(Q2, {delay: 30}); await clean(p);
  await shot(p, 'k_q2_typed', {...NODES, input: INPUT});
  await p.keyboard.press('Enter');
  // wait until the run is waiting for approval (the Gmail review step)
  let execId = '';
  const t0 = Date.now();
  while (Date.now() - t0 < 120000 && !execId) {
    await p.waitForTimeout(2500);
    const ex = await apiExec();
    const w = ex.find((e) => e[1] === 'waiting' && /Free Lesson/.test(e[2]));
    if (w) execId = w[0];
  }
  console.log('waiting execution', execId);
  await p.waitForTimeout(2500); await clean(p);
  await shot(p, 'k_q2_waiting', {...NODES, input: INPUT, last: `js:[...document.querySelectorAll('[class*="chat" i] [class*="message" i]')].pop()`});
  console.log(String(await p.evaluate(`(document.querySelector('[class*="chat" i][class*="messages" i]')||document.body).innerText.slice(-400)`)));
  // Gmail: the approval email
  const g = ctx.pages().find((x) => x.url().includes('mail.google.com')) ?? await ctx.newPage();
  await g.bringToFront();
  let href = '';
  const t1 = Date.now();
  while (Date.now() - t1 < 150000 && !href) {
    await g.goto('https://mail.google.com/mail/u/0/#search/Stocky'); await g.waitForTimeout(6000);
    await prep(g); await g.addStyleTag({content: GMAIL_CSS}).catch(() => {}); await g.evaluate(GMASK); await g.mouse.move(1900, 1000);
    const row = g.locator('tr.zA').first();
    if (!(await row.count())) continue;
    await shot(g, 'g_list', {row: 'tr.zA'});
    await row.click(); await g.waitForTimeout(4000);
    await prep(g); await g.addStyleTag({content: GMAIL_CSS}).catch(() => {}); await g.evaluate(GMASK); await g.mouse.move(1900, 1000);
    const hrefs = await g.evaluate(`[...document.querySelectorAll('a')].filter(a => a.textContent.trim() === 'Approve' && /webhook-waiting/.test(a.href)).map(a => a.href)`) as string[];
    href = hrefs.find((h) => h.includes(`/webhook-waiting/${execId}/`)) ?? '';
  }
  if (!href) { console.log('approval email not found'); process.exit(1); }
  await shot(g, 'g_email', {
    subject: 'h2.hP',
    body: `js:[...document.querySelectorAll('.a3s')].pop()`,
    approve: `js:[...document.querySelectorAll('a')].find(a => a.textContent.trim() === 'Approve' && a.href.includes('/webhook-waiting/${execId}/'))`,
    reject: `js:[...document.querySelectorAll('a')].find(a => a.textContent.trim() === 'Reject' && a.href.includes('/webhook-waiting/${execId}/'))`,
  });
  // click Approve (opens n8n's confirmation page in a new tab)
  const t = await ctx.newPage(); await t.goto(href); await t.waitForTimeout(2500); await prep(t); await t.mouse.move(1900, 1000);
  await shot(t, 'g_approved', {msg: 'body'});
  await t.close();
  // wait for Stocky to finish (RFQ created + decision logged)
  const t2 = Date.now();
  while (Date.now() - t2 < 120000) {
    await p.waitForTimeout(3000);
    const ex = await apiExec();
    if (ex.find((e) => e[0] === execId && e[1] === 'success')) break;
  }
  await p.bringToFront(); await p.waitForTimeout(2500); await clean(p);
  await shot(p, 'k_done_chat', {...NODES, input: INPUT});
  // Odoo: open the new draft RFQ
  const o = ctx.pages().find((x) => x.url().includes('brightleaf-supplies.odoo.com')) ?? await ctx.newPage();
  await o.bringToFront();
  await o.goto(`${BASE}/odoo/action-purchase.purchase_rfq`); await o.waitForSelector('.o_list_view, .o_list_renderer, .o_kanban_view', {timeout: 30000});
  await o.waitForTimeout(2500); await prep(o); await o.evaluate(OMASK); await o.mouse.move(1900, 1000);
  await shot(o, 'o_rfq_list', {row: `js:[...document.querySelectorAll('.o_data_row')].find(r => /SafeHands/.test(r.textContent))`});
  await o.locator('.o_data_row', {hasText: 'SafeHands'}).first().click(); await o.waitForTimeout(3000);
  await prep(o); await o.evaluate(OMASK); await o.mouse.move(1900, 1000);
  await shot(o, 'o_rfq', {
    name: '.o_form_view .oe_title, .o_form_view h1',
    vendor: `js:[...document.querySelectorAll('.o_field_widget[name=partner_id]')][0]`,
    line: `js:[...document.querySelectorAll('.o_data_row')].find(r => /Gloves/.test(r.textContent))`,
    total: `js:[...document.querySelectorAll('.o_field_widget[name=amount_total], .oe_subtotal_footer, [name=tax_totals]')][0]`,
    status: '.o_statusbar_status',
  });
  console.log('done', execId);
  process.exit(0);
})();
