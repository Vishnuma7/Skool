// Read every member from the Members tab and save them, most recently active first.
// Usage: node scrape_members.cjs members.json
const fs = require('fs');
const {GROUP, skoolPage, minutesAgo} = require('./common.cjs');

const parse = (text) => {
  const L = text.split('\n').map((s) => s.trim()).filter(Boolean);
  const out = [];
  for (let i = 2; i < L.length - 1; i++) {
    if (!(L[i] === 'CHAT' && L[i + 1] === 'MEMBERSHIP' && L[i - 1].startsWith('@'))) continue;
    const premium = L[i - 2] === '(Premium)';
    const m = {name: (premium ? L[i - 3] : L[i - 2]).replace(/ /g, ' '), handle: L[i - 1], premium, tier: '', active: '', joined: '', source: '', bio: ''};
    const bio = [];
    for (let j = i + 2; j < L.length && !(L[j + 2] === 'CHAT' && L[j + 3] === 'MEMBERSHIP'); j++) {
      const s = L[j];
      if (s.startsWith('Active ') || s === 'Online now') m.active = s;
      else if (s.startsWith('Joined from') || s === 'Joined directly') m.source = s;
      else if (s.startsWith('Joined ')) m.joined = s.slice(7);
      else if (!m.active) bio.push(s);
      if (m.joined && !m.tier && /^(Free|\$.*)$/.test(s)) m.tier = s;
    }
    m.bio = bio.join(' ');
    out.push(m);
  }
  return out;
};

(async () => {
  const out = process.argv[2] || 'members.json';
  const p = await skoolPage();
  const all = new Map();
  for (let n = 1; n <= 100; n++) {
    await p.goto(`https://www.skool.com/${GROUP}/-/members?p=${n}`, {waitUntil: 'domcontentloaded', timeout: 30000});
    await p.waitForTimeout(2500 + Math.random() * 1500);
    let added = 0;
    for (const m of parse(await p.evaluate(() => document.body.innerText))) if (!all.has(m.handle)) { all.set(m.handle, m); added++; }
    console.log('page', n, 'new', added);
    if (!added) break;
  }
  const list = [...all.values()].sort((a, b) => minutesAgo(a.active) - minutesAgo(b.active));
  fs.writeFileSync(out, JSON.stringify(list, null, 1));
  console.log('saved', list.length, 'members to', out);
  process.exit(0);
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
