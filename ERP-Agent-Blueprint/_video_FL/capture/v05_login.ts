import {connect} from './cdp';
import {byText, emulate} from './snap';
import {shot} from './v05_lib';
(async () => {
  const b = await connect(); const ctx = await b.newContext({viewport: null});
  const p = await ctx.newPage(); await emulate(p);
  await p.goto('https://platform.claude.com/login', {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(5000);
  await p.getByRole('button', {name: 'Reject all cookies'}).first().click({timeout: 4000}).catch(() => console.log('no cookie button'));
  await p.waitForTimeout(1500); await p.mouse.move(1919, 1079);
  await shot(p, 'c3_login', {google: byText('Continue with Google', 'button, a'), email: 'input[type=email], input[name*="email" i]'});
  await ctx.close(); process.exit(0);
})();
