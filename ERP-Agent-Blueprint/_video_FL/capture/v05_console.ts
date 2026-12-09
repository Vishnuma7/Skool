// Video 5 · S3 Claude Console screens (read-only: nothing is bought or saved; limit dialogs are cancelled).
// Masks: account owner's name/org → Sarah Mitchell / BrightLeaf Supplies; billing address + card details hidden.
import {Page} from 'playwright-core';
import {connect} from './cdp';
import {byText, emulate} from './snap';
import {shot} from './v05_lib';
const C = 'https://platform.claude.com';
export const MASK = `(() => {
  const swap = [[/[A-Za-z0-9._%+-]+@experidium\.com/gi, 'sarah.mitchell@brightleafsupplies.com'], [/Adithyan Arin['’]s Individual Org/gi, 'BrightLeaf Supplies'], [/Adithyan Arin['’]s Individu[^<]*/gi, 'BrightLeaf Supplies'], [/Adithyan Arin/gi, 'Sarah Mitchell'], [/Adithyan/gi, 'Sarah']];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { let t = n.textContent; for (const [a, b] of swap) t = t.replace(a, b); if (t !== n.textContent) n.textContent = t; }
  const setV = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  document.querySelectorAll('input').forEach((i) => { let v = i.value; for (const [a, b] of swap) v = v.replace(a, b); if (v !== i.value) setV.call(i, v); });
  // the tutorial sets a $10 monthly limit with a $5 alert (the real account keeps $3 / $2)
  const w2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let m;
  while ((m = w2.nextNode())) { let t = m.textContent;
    t = t.replace(/of \$3 limit/, 'of $10 limit').replace(/^\$3$/, '$10').replace(/limit of \$3 applies/, 'limit of $10 applies').replace(/spend reaches \$2\./, 'spend reaches $5.');
    if (t !== m.textContent) m.textContent = t; }
  // hide billing address & card rows (Billing page)
  for (const h of document.querySelectorAll('h1,h2,h3,h4,div,span,p')) {
    const t = (h.textContent || '').trim();
    if ((t === 'Billing address' || t === 'Payment details') && h.children.length === 0) {
      let sec = h; for (let i = 0; i < 6 && sec.parentElement && !(sec.parentElement.querySelectorAll('h1,h2,h3,h4').length > 1); i++) sec = sec.parentElement;
      sec.style.setProperty('visibility', 'hidden', 'important');
    }
  }
})()`;
export const settle = async (p: Page, ms = 2500) => { await p.waitForTimeout(ms); await emulate(p); await p.addStyleTag({content: '::-webkit-scrollbar{width:0!important;height:0!important}'}).catch(() => {}); await p.evaluate(MASK); await p.mouse.move(1919, 1079); await p.waitForTimeout(300); };
if (require.main === module) (async () => {
  const b = await connect(); const ctx = b.contexts()[0];
  const p = await ctx.newPage();
  // dashboard
  await p.goto(`${C}/dashboard`); await settle(p, 4000);
  await shot(p, 'c3_dashboard', {credits: byText('Organization credits'), keysNav: byText('Keys', 'a, span, div'), spendNav: byText('Spending & usage', 'a, span, div'), getKey: byText('Get API key', 'button, a')});
  // buy credits page: pick $5, switch auto-reload OFF (never press "Buy credits")
  await p.goto(`${C}/create/credits`); await settle(p, 3500);
  await shot(p, 'c3_credits', {five: byText('Starting out', 'button, label, div'), buy: byText('Buy credits', 'button')});
  await p.getByText('Starting out', {exact: true}).first().click().catch(() => console.log('no $5 tile')); await settle(p, 1200);
  await p.mouse.move(700, 700); for (let i = 0; i < 8; i++) { await p.mouse.wheel(0, 400); await p.waitForTimeout(150); }
  await settle(p, 1200);
  const sw = p.locator('[role=switch], button[aria-checked]').last();
  console.log('switches:', await p.locator('[role=switch], button[aria-checked]').count(), 'state:', await sw.getAttribute('aria-checked').catch(() => '?'));
  const AR = `js:[...document.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim() === 'Auto-reload')[0]`;
  const TG = `js:[...document.querySelectorAll('[role=switch], button[aria-checked]')].pop()`;
  await shot(p, 'c3_credits5', {five: byText('Starting out', 'button, label, div'), summary: byText('Purchase summary', 'div'), autoreload: AR, toggle: TG, buy: byText('Buy credits', 'button')});
  if ((await sw.getAttribute('aria-checked').catch(() => null)) === 'true') { await sw.click(); await settle(p, 900); }
  console.log('after:', await sw.getAttribute('aria-checked').catch(() => '?'));
  await shot(p, 'c3_credits5_off', {autoreload: AR, toggle: TG, buy: byText('Buy credits', 'button'), summary: byText('Purchase summary', 'div')});
  // billing page (credit balance + "Auto-reload is off")
  await p.goto(`${C}/settings/billing`); await settle(p, 3500);
  await shot(p, 'c3_billing', {balance: byText('Credit balance'), off: byText('Auto-reload is off'), billingNav: byText('Billing', 'a, span'), limitsNav: byText('Spend limits', 'a, span')});
  // spend limits + the two dialogs (typed, then cancelled)
  await p.goto(`${C}/settings/spend-limits`); await settle(p, 3500);
  await shot(p, 'c3_limits', {adjust: byText('Adjust limit', 'button'), edit: `js:[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Edit')`, monthly: byText('Monthly spend limit'), email: byText('Email notifications')});
  await p.getByRole('button', {name: 'Adjust limit'}).first().click(); await settle(p, 1500);
  const inp = p.locator('[role=dialog] input').first();
  await inp.fill('10'); await settle(p, 600);
  await shot(p, 'c3_limit_dialog', {dialog: '[role=dialog]', input: '[role=dialog] input', save: `js:[...document.querySelectorAll('[role=dialog] button')].pop()`});
  await p.keyboard.press('Escape'); await settle(p, 1000);
  await p.locator('button', {hasText: /^Edit$/}).first().click(); await settle(p, 1500);
  await p.locator('[role=dialog] input').first().fill('5'); await settle(p, 600);
  await shot(p, 'c3_alert_dialog', {dialog: '[role=dialog]', input: '[role=dialog] input', save: `js:[...document.querySelectorAll('[role=dialog] button')].pop()`});
  await p.keyboard.press('Escape'); await settle(p, 1000);
  // keys page (empty)
  await p.goto(`${C}/settings/keys`); await settle(p, 3500);
  await shot(p, 'c3_keys', {create: `js:[...document.querySelectorAll('button')].find(b => /Create key/.test(b.textContent))`, keysNav: byText('API keys', 'a, span')});
  await p.close(); process.exit(0);
})();
