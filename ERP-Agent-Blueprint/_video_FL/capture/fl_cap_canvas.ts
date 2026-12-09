// Free lesson · clean canvas (no run data, chat hidden) and the finished run (execution view, all nodes green).
import {open, N8N, clean, shot} from './v05_lib';
import {node} from './snap';
import * as fs from 'fs';
const {main} = JSON.parse(fs.readFileSync('work/wf_ids.json', 'utf8'));
const EXEC = process.argv[2];
const N = (n: string) => node(n);
const NODES = {trigger: N('When chat message received'), agent: N('Stocky (AI Agent)'), claude: N('Claude'),
  products: N('get_products_and_stock'), rules: N('get_reorder_rules'), suppliers: N('get_supplier_info'),
  log: N('log_decision'), gmail: N('Ask Sarah to approve (Gmail)'), rfq: N('create_rfq_in_odoo')};
(async () => {
  const p = await open(); await p.bringToFront();
  await p.goto(`${N8N}/workflow/${main}`); await p.waitForTimeout(6000); await clean(p);
  const hide = p.getByRole('button', {name: /Hide chat/i});
  if (await hide.count()) { await hide.first().click({force: true}); await p.waitForTimeout(1000); }
  await p.evaluate(`(() => { const b = document.querySelector('[data-test-id="zoom-to-fit"]'); if (b) b.click(); })()`); await p.waitForTimeout(900); await clean(p);
  await shot(p, 'k_canvas', NODES);
  if (EXEC) {
    await p.goto(`${N8N}/workflow/${main}/executions/${EXEC}`); await p.waitForTimeout(7000); await clean(p);
    const fr = p.frames().find((f) => f !== p.mainFrame() && /n8n/.test(f.url()));
    console.log('frames', p.frames().length, fr ? fr.url().slice(0, 60) : 'none');
    await shot(p, 'k_done', {list: '[data-test-id="execution-list-item"], .execution-card', ...NODES});
  }
  process.exit(0);
})();
