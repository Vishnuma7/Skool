// usage: npx tsx capture/v10_open.ts <url> <shotName> [waitMs]
import {connect} from './cdp';
import {mask} from './v10_lib';
import {clean, shot} from './v05_lib';
(async () => {
  const [url, name, wait = '7000'] = process.argv.slice(2);
  const b = await connect(); const n = await b.contexts()[0].newPage();
  await n.goto(url); await n.waitForTimeout(Number(wait)); await clean(n); await mask(n);
  await shot(n, name, {name: '[data-test-id="workflow-name-input"], [data-test-id="inline-edit-preview"]'});
  await n.close(); process.exit(0);
})();
