// Step 2: Claude Console spend limits. Typed then cancelled (the real account keeps its own $3 limit / $2 alert).
// "before" shot = Video 5's tutorial values ($10 limit / $5 alert); "after" shot = this video's $20 limit / $10 alert.
import {connect} from './cdp';
import {byText} from './snap';
import {shot} from './v05_lib';
import {settle} from './v05_console';
const C = 'https://platform.claude.com';
const vals = (lim: number, alert: number, pct: string) => (a: {lim: number; alert: number; pct: string}) => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let m: Node | null;
  while ((m = w.nextNode())) {
    let t = m.textContent || '';
    t = t.replace(/^\$(3|10|20)$/, () => '$' + a.lim).replace(/limit of \$(3|10|20) applies/, () => 'limit of $' + a.lim + ' applies')
      .replace(/spend reaches \$(2|5|10)\./, () => 'spend reaches $' + a.alert + '.').replace(/^\d+% used$/, () => a.pct + ' used');
    if (t !== m.textContent) m.textContent = t;
  }
};
const apply = (p: any, lim: number, alert: number, pct: string) => p.evaluate(vals(lim, alert, pct), {lim, alert, pct});
(async () => {
  const b = await connect(); const p = await b.contexts()[0].newPage();
  await p.goto(`${C}/settings/spend-limits`); await settle(p, 4500);
  const T = {adjust: byText('Adjust limit', 'button'), edit: `js:[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Edit')`, monthly: byText('Monthly spend limit'), email: byText('Email notifications')};
  await apply(p, 10, 5, '2%'); await shot(p, 's2_limits_before', T);
  await p.getByRole('button', {name: 'Adjust limit'}).first().click(); await settle(p, 1500);
  await p.locator('[role=dialog] input').first().fill('20'); await settle(p, 600); await apply(p, 10, 5, '2%');
  await shot(p, 's2_limit_dialog', {dialog: '[role=dialog]', input: '[role=dialog] input', save: `js:[...document.querySelectorAll('[role=dialog] button')].pop()`});
  await p.keyboard.press('Escape'); await settle(p, 1000);
  await p.locator('button', {hasText: /^Edit$/}).first().click(); await settle(p, 1500);
  await p.locator('[role=dialog] input').first().fill('10'); await settle(p, 600); await apply(p, 20, 5, '1%');
  await shot(p, 's2_alert_dialog', {dialog: '[role=dialog]', input: '[role=dialog] input', save: `js:[...document.querySelectorAll('[role=dialog] button')].pop()`});
  await p.keyboard.press('Escape'); await settle(p, 1000);
  await p.evaluate(() => (document.activeElement as HTMLElement | null)?.blur()); await p.mouse.move(1919, 1079);
  await apply(p, 20, 10, '1%'); await p.waitForTimeout(300);
  await shot(p, 's2_limits_after', T);
  console.log('after text:', (await p.evaluate(() => document.body.innerText)).match(/Monthly spend limit[\s\S]{0,120}/)?.[0].replace(/\n/g, ' | '));
  await p.close(); process.exit(0);
})();
