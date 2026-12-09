// Read-only: open each member's chat and report what the admin account has already sent them.
// Usage: node check_chats.cjs @handle1 @handle2 ...   -> writes chatcheck.json (git-ignored folder data, delete after use)
const fs = require('fs');
const {GROUP, skoolPage} = require('./common.cjs');
const handles = process.argv.slice(2);
(async () => {
  const p = await skoolPage();
  const res = [];
  for (const h of handles) {
    await p.goto(`https://www.skool.com/${h}?g=${GROUP}`, {waitUntil: 'domcontentloaded', timeout: 30000});
    await p.waitForTimeout(3000);
    await p.locator('button:has-text("Chat")').first().click();
    await p.locator('textarea[placeholder^="Message"]').first().waitFor({state: 'visible', timeout: 15000});
    await p.waitForTimeout(3000);
    const body = await p.evaluate(() => document.body.innerText);
    const i = body.lastIndexOf('know each other from');
    const txt = i < 0 ? '' : body.slice(i);
    const lines = txt.split('\n').map((s) => s.trim());
    let admin = 0, member = 0;
    for (let k = 0; k < lines.length - 1; k++) {
      if (/^\d{1,2}:\d{2}(am|pm)$/.test(lines[k + 1])) { if (lines[k] === 'Adithyan P b') admin++; else member++; }
    }
    res.push({h, admin, member, tail: txt.replace(/\s+/g, ' ').slice(-400)});
    console.log(h, '| admin msgs:', admin, '| member msgs:', member);
    await p.keyboard.press('Escape');
    await p.waitForTimeout(1500);
  }
  fs.writeFileSync('chatcheck.json', JSON.stringify(res, null, 1));
  process.exit(0);
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
