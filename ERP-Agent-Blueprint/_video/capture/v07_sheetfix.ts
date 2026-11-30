import {connect} from './cdp';
import {prepSheets, snapSheet, measure, goto as sgoto, selRect} from './sheets';
(async () => {
  const b = await connect();
  const g = b.contexts()[0].pages().find((x) => x.url().includes('docs.google.com/spreadsheets/d/'))!;
  await g.bringToFront(); await prepSheets(g);
  for (const col of ['B', 'C']) {
    await sgoto(g, `${col}1`); const r = await selRect(g);
    if (r) { await g.mouse.dblclick(r.x + r.w, 152); await g.waitForTimeout(1000); }
  }
  const r = await measure(g, {hdr: 'A1:C1', glp: 'A6:C6', oil: 'A8:C8', ids: 'C2:C11'});
  await sgoto(g, 'E14');
  await snapSheet(g, 's4_sheet_map', r);
  await g.screenshot({path: 'work/v07/peek_s4_sheet_map.png', scale: 'css'});
  process.exit(0);
})();
