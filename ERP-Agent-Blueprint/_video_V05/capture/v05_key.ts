// Video 5 · S3 key creation (Claude Console) + S4 storing it in n8n Credentials.
// The key is held only in memory: masked in every screenshot, never printed or written to disk, typed only into n8n.
import {connect} from './cdp';
import {byText, emulate} from './snap';
import {MASK} from './v05_console';
import {clean, N8N, shot} from './v05_lib';
const C = 'https://platform.claude.com';
const KEYMASK = `(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) if (/sk-ant-/.test(n.textContent)) n.textContent = n.textContent.replace(/sk-ant-[A-Za-z0-9_\\-]+/g, (m) => m.slice(0, 14) + '••••••••••••••••••••••••' + m.slice(-4));
  const setV = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  document.querySelectorAll('input').forEach((i) => { if (/sk-ant-/.test(i.value)) setV.call(i, i.value.slice(0, 14) + '••••••••••••••••••••••••' + i.value.slice(-4)); }); })()`;
const DLG_BTN_RE = /^(Add|Create|Create key)$/;
(async () => {
  const b = await connect(); const ctx = b.contexts()[0];
  const p = await ctx.newPage(); await emulate(p);
  const settle = async (ms = 1500) => { await p.waitForTimeout(ms); await p.evaluate(MASK); await p.evaluate(KEYMASK); await p.mouse.move(1919, 1079); };
  await p.goto(`${C}/settings/keys`); await settle(3500);
  await p.locator('button', {hasText: /Create key/}).first().click(); await settle(1500);
  console.log('dialog inputs:', await p.locator('[role=dialog] input').count(), '| buttons:', await p.evaluate(`[...document.querySelectorAll('[role=dialog] button')].map(b => b.textContent.trim()).join(' | ')`));
  const ELSE = `js:[...document.querySelectorAll('[role=dialog] *')].filter(e => e.children.length === 0 && e.textContent.trim() === 'Somewhere else')[0]?.closest('button, a, [role=button], [role=radio], div[tabindex]') || [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim() === 'Somewhere else')[0]`;
  await shot(p, 'c3_keychoice', {dialog: '[role=dialog]', other: ELSE});
  await p.getByText('Somewhere else', {exact: true}).first().click(); await settle(1800);
  console.log('after choice: inputs', await p.locator('input:visible').count(), '| buttons:', await p.evaluate(`[...document.querySelectorAll('[role=dialog] button')].map(b => b.textContent.trim()).join(' | ')`));
  await shot(p, 'c3_keydialog', {dialog: '[role=dialog]', name: '[role=dialog] input'});
  await p.locator('[role=dialog] input:visible, input:visible').first().fill('n8n-stocky-brightleaf'); await settle(600);
  const addBtn = `js:[...document.querySelectorAll('[role=dialog] button')].find(b => /^(Add|Create|Create key)$/.test(b.textContent.trim()))`;
  await shot(p, 'c3_keynamed', {dialog: '[role=dialog]', name: '[role=dialog] input', add: addBtn});
  await p.locator('[role=dialog] button').filter({hasText: DLG_BTN_RE}).last().click();
  await p.waitForTimeout(3500);
  // read the key (only into memory)
  const key: string = await p.evaluate(`(() => { const t = document.body.innerText.match(/sk-ant-[A-Za-z0-9_\\-]{20,}/); if (t) return t[0];
    const i = [...document.querySelectorAll('input, textarea')].find(x => /sk-ant-/.test(x.value)); return i ? i.value : ''; })()`);
  console.log('key found:', key.startsWith('sk-ant-') ? `yes (${key.length} chars)` : 'NO');
  console.log('reveal buttons:', await p.evaluate(`[...document.querySelectorAll('[role=dialog] button')].map(b => (b.textContent.trim() || b.getAttribute('aria-label') || '?')).join(' | ')`));
  await settle(300);
  await shot(p, 'c3_keyshown', {
    dialog: '[role=dialog]',
    key: `js:[...document.querySelectorAll('[role=dialog] *')].filter(e => e.children.length === 0 && /sk-ant-/.test(e.textContent + (e.value || '')))[0]`,
    copy: `js:[...document.querySelectorAll('[role=dialog] button')].find(b => /copy/i.test(b.textContent + (b.getAttribute('aria-label') || '')))`,
    warn: `js:[...document.querySelectorAll('[role=dialog] *')].filter(e => e.children.length === 0 && /once|able to|again/i.test(e.textContent))[0]`,
  });
  if (!key.startsWith('sk-ant-')) { console.log('stopping: key not read'); process.exit(1); }
  await p.locator('[role=dialog] button').filter({hasText: /^(Done|Close|Copy and close|Copy & close)/i}).first().click({timeout: 5000}).catch(() => p.keyboard.press('Escape'));
  await settle(1500);
  await shot(p, 'c3_keylist', {row: byText('n8n-stocky-brightleaf', 'td, div, span')});
  await p.close();

  // ---- n8n: store the key in Credentials
  const n = await ctx.newPage(); await emulate(n);
  const HIDE_OLD = `(() => { document.querySelectorAll('[data-test-id="resources-list-item"]').forEach((card) => {
    if (!/Anthropic/.test(card.textContent)) card.style.setProperty('display', 'none', 'important'); }); })()`;
  await n.goto(`${N8N}/home/credentials`); await n.waitForTimeout(4000); await clean(n); await n.evaluate(HIDE_OLD);
  await shot(n, 's4_credtab', {
    tab: `js:[...document.querySelectorAll('a, div, span')].filter(e => e.children.length === 0 && e.textContent.trim() === 'Credentials')[0]`,
    create: `js:[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Create credential')`,
  });
  await n.getByRole('button', {name: 'Create credential'}).first().click(); await n.waitForTimeout(1500); await clean(n);
  await shot(n, 's4_modal', {modal: '.el-dialog', select: '[data-test-id="new-credential-type-select"]', cont: '[data-test-id="new-credential-type-button"]'});
  await n.locator('[data-test-id="new-credential-type-select"] input').first().type('Anthropic', {delay: 60}); await n.waitForTimeout(1500); await clean(n);
  await shot(n, 's4_search', {select: '[data-test-id="new-credential-type-select"]', option: `js:[...document.querySelectorAll('.el-select-dropdown__item, [role=option]')].find(e => e.getBoundingClientRect().width > 0 && /Anthropic/.test(e.textContent))`});
  await n.keyboard.press('Enter'); await n.waitForTimeout(800); await clean(n);
  await shot(n, 's4_selected', {select: '[data-test-id="new-credential-type-select"]', cont: '[data-test-id="new-credential-type-button"]'});
  await n.click('[data-test-id="new-credential-type-button"]'); await n.waitForTimeout(2500); await clean(n);
  const API = '[data-test-id="parameter-input-apiKey"] input';
  await shot(n, 's4_form', {apiKey: '[data-test-id="parameter-input-apiKey"]', name: '[data-test-id="credential-name"]', save: '[data-test-id="credential-save-button"]'});
  await n.locator(API).first().fill(key); await n.waitForTimeout(800); await clean(n);
  await shot(n, 's4_pasted', {apiKey: '[data-test-id="parameter-input-apiKey"]', name: '[data-test-id="credential-name"]', save: '[data-test-id="credential-save-button"]'});
  await n.click('[data-test-id="credential-name"] [data-test-id="inline-edit-preview"]'); await n.waitForTimeout(500);
  await n.keyboard.press('Control+A'); await n.keyboard.type('Anthropic – BrightLeaf', {delay: 40}); await n.waitForTimeout(400); await clean(n);
  await shot(n, 's4_renaming', {name: '[data-test-id="credential-name"]'});
  await n.keyboard.press('Enter'); await n.waitForTimeout(600);
  await n.click('[data-test-id="credential-save-button"]'); await n.waitForTimeout(6000); await clean(n);
  const ok = await n.evaluate(`(document.body.innerText.match(/Connection tested successfully|Couldn.t connect[^\\n]*/i) || ['no banner text'])[0]`);
  console.log('n8n test result:', ok);
  await shot(n, 's4_saved', {
    banner: `js:[...document.querySelectorAll('*')].filter(e => e.children.length <= 1 && /Connection tested successfully/.test(e.textContent)).sort((a, b) => a.textContent.length - b.textContent.length)[0]`,
    name: '[data-test-id="credential-name"]', apiKey: '[data-test-id="parameter-input-apiKey"]',
  });
  await n.click('[data-test-id="dialog-close-button"]').catch(() => n.keyboard.press('Escape')); await n.waitForTimeout(2000);
  await n.reload(); await n.waitForTimeout(4000); await clean(n); await n.evaluate(HIDE_OLD);
  await shot(n, 's4_list', {card: `js:[...document.querySelectorAll('[data-test-id="resources-list-item"]')].find(c => /Anthropic/.test(c.textContent))`});
  await n.locator('[data-test-id="resources-list-item"]').filter({hasText: 'Anthropic'}).first().click(); await n.waitForTimeout(2500); await clean(n);
  await shot(n, 's4_reopen', {apiKey: '[data-test-id="parameter-input-apiKey"]', name: '[data-test-id="credential-name"]'});
  await n.click('[data-test-id="dialog-close-button"]').catch(() => n.keyboard.press('Escape'));
  await n.close(); process.exit(0);
})();
