// Workflow-list shots with only the Video 10 workflows visible.
// usage: npx tsx capture/v10_lists.ts <shotName> [comma-separated names to keep; default = all five V10 workflows]
import {connect} from './cdp';
import {N8N, mask} from './v10_lib';
import {shot} from './v05_lib';
import {prep} from './snap';
import {V10, onlyV10, cardSel} from './v10_wflist';
(async () => {
  const [name, keepArg] = process.argv.slice(2);
  const keep = keepArg ? keepArg.split(',') : V10;
  const b = await connect(); const n = await b.contexts()[0].newPage();
  await n.goto(`${N8N}/home/workflows`); await n.waitForTimeout(6000); await prep(n); await n.mouse.move(1919, 1079);
  await n.evaluate(onlyV10, keep); await mask(n);
  const T: Record<string, string> = Object.fromEntries(keep.map((w, i) => [`w${i}`, cardSel(w)]));
  T.create = `js:[...document.querySelectorAll('button')].find(b => /Create [Ww]orkflow/.test(b.textContent))`;
  await shot(n, name, T);
  await n.close(); process.exit(0);
})();
