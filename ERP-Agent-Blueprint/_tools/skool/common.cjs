// Shared helpers: connect to the separate Chrome window started with --remote-debugging-port=9333.
const path = require('path');
const {chromium} = require(path.join(__dirname, '../../_video/node_modules/playwright-core'));

const GROUP = process.env.SKOOL_GROUP || 'agentic-scm-6915';

const skoolPage = async () => {
  const b = await chromium.connectOverCDP('http://127.0.0.1:9333');
  const ctx = b.contexts()[0];
  return ctx.pages().find((x) => x.url().includes('skool.com')) || (await ctx.newPage());
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** "Online now" / "Active 5h ago" -> minutes since last active (lower = more recent). */
const minutesAgo = (a) => {
  if (a === 'Online now') return 0;
  const m = /Active (\d+)(mo|[mhdwy]) ago/.exec(a || '');
  if (!m) return 1e9;
  return +m[1] * {m: 1, h: 60, d: 1440, w: 10080, mo: 43200, y: 525600}[m[2]];
};

module.exports = {GROUP, skoolPage, sleep, minutesAgo};
