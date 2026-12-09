// Free lesson: open the newest "Stocky: approve" email in Gmail and click its Approve (or Reject) link.
// Waits up to 3 min for an email newer than the given epoch-ms (argv[2]). Usage: npx tsx capture/fl_approve.ts <executionId> [reject]
import {connect} from './cdp';

const EXEC = process.argv[2] ?? ''; // execution id of the waiting run
const SINCE = 0;
const LABEL = process.argv[3] === 'reject' ? 'Reject' : 'Approve';

(async () => {
  const b = await connect(); const ctx = b.contexts()[0];
  const g = ctx.pages().find((x) => x.url().includes('mail.google.com')) ?? await ctx.newPage();
  await g.bringToFront();
  const t0 = Date.now();
  let href = '';
  while (Date.now() - t0 < 180000 && !href) {
    await g.goto('https://mail.google.com/mail/u/0/#search/Stocky'); await g.waitForTimeout(6000);
    const row = g.locator('tr.zA').first();
    if (!(await row.count())) continue;
    // row timestamp (title attribute of the date cell) must be after SINCE
    const ts = await row.evaluate((r) => (r.querySelector('td.xW span[title], span.bq3[title]') as HTMLElement | null)?.getAttribute('title') ?? '');
    const when = Date.parse(ts.replace(/,? at /, ' ').replace(/ /g, ' '));
    if (SINCE && !(when >= SINCE - 120000)) { await g.waitForTimeout(5000); continue; }
    await row.click(); await g.waitForTimeout(4000);
    await g.locator('[aria-label="Expand all"]').first().click({timeout: 2000}).catch(() => {}); await g.waitForTimeout(1500);
    const hrefs = await g.evaluate(`[...document.querySelectorAll('a')].filter(a => a.textContent.trim() === '${LABEL}' && /webhook-waiting/.test(a.href)).map(a => a.href)`) as string[];
    href = hrefs.find((h) => h.includes(`/webhook-waiting/${EXEC}/`)) ?? '';
    if (!href) await g.waitForTimeout(5000);
  }
  if (!href) { console.log('no approval email found'); process.exit(1); }
  const t = await ctx.newPage(); await t.goto(href); await t.waitForTimeout(2500);
  console.log(LABEL, '->', (await t.evaluate('document.body.innerText')).slice(0, 40).replace(/\s+/g, ' '));
  await t.close();
  process.exit(0);
})();
