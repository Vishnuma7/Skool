// NVIDIA NGC helper in the capture Chrome. Usage: npx tsx capture/ngc.ts open | status | text
// "text" prints visible page text with any nvapi- key masked (the key itself is never printed).
import {connect} from './cdp';

const URL = 'https://org.ngc.nvidia.com/setup/api-keys';
(async () => {
  const mode = process.argv[2] ?? 'status';
  const b = await connect();
  const ctx = b.contexts()[0];
  let p = ctx.pages().find((x) => /ngc\.nvidia\.com|nvidia\.com\/(login|signin)|login\.nvgs|nvidia\.com/.test(x.url()));
  if (mode === 'open') {
    if (!p) p = await ctx.newPage();
    await p.goto(URL, {waitUntil: 'domcontentloaded'});
    await p.bringToFront();
  }
  if (!p) { console.log('no NVIDIA tab'); process.exit(0); }
  await p.waitForTimeout(3000);
  console.log('URL:', p.url());
  console.log('TITLE:', await p.title());
  if (mode === 'text') {
    const t = await p.evaluate(() => document.body.innerText);
    console.log(t.replace(/nvapi-[A-Za-z0-9_\-]+/g, 'nvapi-****').slice(0, 3000));
  }
  process.exit(0);
})();
