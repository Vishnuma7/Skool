import {connect} from './cdp';
(async () => {
  const b = await connect();
  const p = b.contexts()[0].pages().find((x) => /ngc\.nvidia\.com/.test(x.url()))!;
  await p.goto(process.argv[2], {waitUntil: 'domcontentloaded'});
  await p.waitForTimeout(7000);
  console.log('URL:', p.url().slice(0, 140));
  console.log((await p.evaluate(() => document.body.innerText)).replace(/nvapi-[A-Za-z0-9_\-]+/g, 'nvapi-****').slice(0, 2500));
  process.exit(0);
})();
