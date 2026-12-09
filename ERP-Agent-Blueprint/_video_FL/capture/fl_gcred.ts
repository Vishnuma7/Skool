// Free lesson: open n8n's "new credential" form for Gmail / Google Sheets, name it, and press "Sign in with Google".
// The Google consent popup is left open for the user to approve. Usage: npx tsx capture/fl_gcred.ts gmail|sheets
import {open, N8N, clean} from './v05_lib';

const KIND = process.argv[2] === 'sheets'
  ? {search: 'Google Sheets OAuth2', name: 'Google Sheets – BrightLeaf'}
  : {search: 'Gmail OAuth2', name: 'Gmail – BrightLeaf'};

(async () => {
  const n = await open();
  await n.bringToFront();
  await n.goto(`${N8N}/home/credentials`); await n.waitForTimeout(4000); await clean(n);
  await n.getByRole('button', {name: 'Create credential'}).first().click(); await n.waitForTimeout(1500);
  await n.locator('[data-test-id="new-credential-type-select"] input').first().type(KIND.search.split(' ')[0] + ' ' + (KIND.search.split(' ')[1] ?? ''), {delay: 50});
  await n.waitForTimeout(1500);
  const opts = await n.evaluate(`[...document.querySelectorAll('.el-select-dropdown__item, [role=option]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.textContent.trim())`);
  console.log('options', opts);
  await n.evaluate(`(() => { const re = /${KIND.search.replace(/ /g, '\\s*')}/i; const o = [...document.querySelectorAll('.el-select-dropdown__item, [role=option]')].find(e => e.getBoundingClientRect().width > 0 && re.test(e.textContent)); if (o) o.click(); return !!o; })()`);
  await n.waitForTimeout(800);
  await n.click('[data-test-id="new-credential-type-button"]'); await n.waitForTimeout(2500);
  await n.click('[data-test-id="credential-name"] [data-test-id="inline-edit-preview"]'); await n.waitForTimeout(400);
  await n.keyboard.press('Control+A'); await n.keyboard.type(KIND.name); await n.keyboard.press('Enter'); await n.waitForTimeout(600);
  const btns = await n.evaluate(`[...document.querySelectorAll('.el-dialog button, [role=dialog] button')].map(b => (b.textContent||'').trim() || b.getAttribute('aria-label')).filter(Boolean)`);
  console.log('buttons', btns);
  console.log('ready: dialog open'); process.exit(0);

  await n.waitForTimeout(4000);
  for (const pg of n.context().pages()) console.log('tab', pg.url().slice(0, 100));
  process.exit(0);
})();
