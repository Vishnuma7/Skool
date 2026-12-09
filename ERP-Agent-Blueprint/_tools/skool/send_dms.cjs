// Send one DM per member from outbox.json, 60-120 s apart. Stops at the first message it can't confirm.
// outbox.json: [{"name": "...", "handle": "@...", "msg": "Hi ...!\n\n..."}]
// Usage: node send_dms.cjs outbox.json sendlog.json <from#> <to#>   (1-based, inclusive)
// Re-running is safe: anyone already marked "sent" in the log is skipped.
const fs = require('fs');
const {GROUP, skoolPage, sleep} = require('./common.cjs');

const [, , OUT, LOG, A, B] = process.argv;
if (!OUT || !LOG || !A || !B) { console.error('usage: node send_dms.cjs outbox.json sendlog.json <from#> <to#>'); process.exit(1); }
const box = JSON.parse(fs.readFileSync(OUT, 'utf8'));
const log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, 'utf8')) : [];

(async () => {
  const p = await skoolPage();
  for (let i = +A; i <= +B; i++) {
    const o = box[i - 1];
    if (log.some((l) => l.handle === o.handle && l.status === 'sent')) { console.log(i, o.name, 'already sent, skip'); continue; }
    await p.goto(`https://www.skool.com/${o.handle}?g=${GROUP}`, {waitUntil: 'domcontentloaded', timeout: 30000});
    await p.waitForTimeout(3000);
    await p.locator('button:has-text("Chat")').first().click();
    const ta = p.locator('textarea[placeholder^="Message"]').first();
    await ta.waitFor({state: 'visible', timeout: 15000});
    await p.waitForTimeout(1500);
    const lines = o.msg.split('\n');
    await ta.click();
    for (let k = 0; k < lines.length; k++) {
      if (lines[k]) await ta.type(lines[k], {delay: 8});
      if (k < lines.length - 1) await p.keyboard.press('Shift+Enter');
    }
    await p.waitForTimeout(800);
    await p.keyboard.press('Enter');
    await p.waitForTimeout(3000);
    const left = await ta.inputValue().catch(() => 'ERR');
    const shown = await p.evaluate((s) => document.body.innerText.includes(s), lines[lines.length - 1]);
    const ok = left.trim() === '' && shown;
    log.push({n: i, name: o.name, handle: o.handle, status: ok ? 'sent' : 'CHECK', at: new Date().toISOString()});
    fs.writeFileSync(LOG, JSON.stringify(log, null, 1));
    console.log(i, o.name, ok ? 'sent' : 'NOT CONFIRMED - stopping');
    await p.keyboard.press('Escape');
    if (!ok) { await p.screenshot({path: `${LOG}.fail_${i}.png`}); process.exit(2); }
    if (i < +B) { const w = 60000 + Math.random() * 60000; console.log('  waiting', Math.round(w / 1000), 's'); await sleep(w); }
  }
  process.exit(0);
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
