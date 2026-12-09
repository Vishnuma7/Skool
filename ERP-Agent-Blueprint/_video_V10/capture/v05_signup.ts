// Video 5 · S1 + S3 sign-in pages, from a fresh private context (no logins). Forms are filled but NEVER submitted.
import {connect} from './cdp';
import {byText, emulate} from './snap';
import {shot} from './v05_lib';
const COOKIE_CSS = `#onetrust-banner-sdk, #onetrust-consent-sdk, .cky-consent-container, [id*="cookie" i], [class*="cookie-banner" i], [class*="CookieBanner"], [aria-label*="cookie" i] { display: none !important; }
::-webkit-scrollbar { width: 0 !important; height: 0 !important; }`;
const ldump = (p: any) => p.evaluate(`[...document.querySelectorAll('input')].filter(i => i.getBoundingClientRect().width > 0).map(i => i.type + ':' + (i.name || i.id || i.placeholder || '')).join(' | ')`);
(async () => {
  const b = await connect();
  const ctx = await b.newContext({viewport: null});
  const p = await ctx.newPage(); await emulate(p);
  const tidy = async (ms = 2500) => { await p.waitForTimeout(ms); await p.addStyleTag({content: COOKIE_CSS}).catch(() => {}); await p.mouse.move(1919, 1079); await p.waitForTimeout(300); };
  // n8n.io home
  await p.goto('https://n8n.io/', {waitUntil: 'domcontentloaded'}); await tidy(5000);
  for (const t of ['Accept all', 'Accept', 'Reject all', 'Got it']) await p.getByRole('button', {name: t}).first().click({timeout: 1500}).catch(() => {});
  await tidy(1000);
  await shot(p, 's1_home', {cta: `js:[...document.querySelectorAll('a, button')].filter(e => /Get started/i.test(e.textContent) && e.getBoundingClientRect().width > 0).sort((a, b) => a.getBoundingClientRect().y - b.getBoundingClientRect().y || b.getBoundingClientRect().x - a.getBoundingClientRect().x)[0]`});
  // sign-up form
  await p.goto('https://app.n8n.cloud/register', {waitUntil: 'domcontentloaded'}); await tidy(6000);
  console.log('register url:', p.url(), '| inputs:', await ldump(p));
  await shot(p, 's1_register', {});
  const fill = async (re: RegExp, v: string) => {
    const i = p.locator('input:visible').filter({has: p.locator('xpath=self::*')});
    const all = await p.locator('input:visible').all();
    for (const el of all) { const id = `${await el.getAttribute('name')} ${await el.getAttribute('id')} ${await el.getAttribute('placeholder')} ${await el.getAttribute('type')} ${await el.getAttribute('autocomplete')}`; if (re.test(id)) { await el.click(); await el.fill(v); return true; } }
    void i; return false;
  };
  const r = [await fill(/first/i, 'Sarah'), await fill(/last/i, 'Mitchell'), await fill(/email/i, 'sarah.mitchell@brightleafsupplies.com'), await fill(/password/i, 'BrightLeaf-2026!')];
  console.log('filled first/last/email/password:', r.join(','));
  await tidy(800);
  await shot(p, 's1_register_filled', {
    first: 'input[name*="first" i], input[id*="first" i]', email: 'input[type=email], input[name*="email" i]', password: 'input[type=password]',
    submit: `js:[...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 0 && /start|sign up|create|get started|continue/i.test(e.textContent)).pop()`,
  });
  // Claude Console sign-in page
  await p.goto('https://platform.claude.com/login', {waitUntil: 'domcontentloaded'}); await tidy(5000);
  console.log('console url:', p.url());
  await shot(p, 'c3_login', {google: byText('Continue with Google', 'button, a'), email: 'input[type=email], input[name*="email" i]'});
  await ctx.close(); process.exit(0);
})();
