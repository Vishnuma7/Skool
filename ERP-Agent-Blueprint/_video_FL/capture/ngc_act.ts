// Act on the NVIDIA tab: npx tsx capture/ngc_act.ts fill "<css>" "<value>" | click "<text>" | buttons
import {connect} from './cdp';
(async () => {
  const [mode, a, v] = process.argv.slice(2);
  const b = await connect();
  const p = b.contexts()[0].pages().find((x) => /nvidia\.com/.test(x.url()));
  if (!p) { console.log('no NVIDIA tab'); process.exit(0); }
  if (mode === 'fill') await p.locator(a).first().fill(v);
  if (mode === 'click') await p.getByRole('button', {name: a}).or(p.getByRole('link', {name: a})).first().click();
  if (mode === 'buttons') {
    const r = await p.evaluate(() => [...document.querySelectorAll('button,a,input,[role=checkbox],[role=option],label')]
      .filter((e) => (e as HTMLElement).offsetParent).map((e) => `${e.tagName} ${(e as any).type ?? ''} | ${(e.textContent || (e as any).placeholder || (e as any).name || '').trim().slice(0, 60)}`));
    console.log(r.join('\n'));
  }
  await p.waitForTimeout(4000);
  console.log('URL:', p.url().slice(0, 120));
  console.log((await p.evaluate(() => document.body.innerText)).replace(/nvapi-[A-Za-z0-9_\-]+/g, 'nvapi-****').slice(0, 1500));
  process.exit(0);
})();
