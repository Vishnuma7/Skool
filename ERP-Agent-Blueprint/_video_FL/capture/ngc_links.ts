import {connect} from './cdp';
(async () => {
  const b = await connect();
  const p = b.contexts()[0].pages().find((x) => /ngc\.nvidia\.com/.test(x.url()))!;
  const r = await p.evaluate(() => [...document.querySelectorAll('a')].filter(a => /subscri|developer program|enterprise|trial/i.test(a.textContent + a.href)).map(a => a.textContent!.trim().slice(0,50) + ' -> ' + a.href));
  console.log(r.join('\n'));
  process.exit(0);
})();
