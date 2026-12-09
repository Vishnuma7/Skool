import {connect} from './cdp';
import {N8N, mask} from './v10_lib';
import {shot} from './v05_lib';
import {prep} from './snap';
(async () => {
  const b = await connect(); const n = await b.contexts()[0].newPage();
  await n.goto(`${N8N}/home/executions`); await n.waitForTimeout(9000); await prep(n); await n.mouse.move(1919, 1079);
  const hide = () => n.evaluate(() => { let k = 0; document.querySelectorAll('tr').forEach((r) => { const t = r.textContent || ''; if (/Stocky/.test(t) && !/Daily Reorder Check \(TEST\)|Error Alerts/.test(t)) { (r as HTMLElement).style.setProperty('display', 'none', 'important'); k++; } }); return k; });
  console.log('hidden', await hide()); await n.waitForTimeout(1500); console.log('hidden again', await hide());
  await mask(n);
  await shot(n, 's3_exec_list', {err: `js:[...document.querySelectorAll('tr')].find(r => /Daily Reorder Check \(TEST\)/.test(r.textContent))`, alert: `js:[...document.querySelectorAll('tr')].find(r => /Error Alerts/.test(r.textContent))`});
  await n.close(); process.exit(0);
})();
