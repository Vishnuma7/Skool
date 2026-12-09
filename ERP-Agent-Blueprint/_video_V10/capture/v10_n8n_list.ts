import {connect} from './cdp';
(async () => {
  const b = await connect(); const n = await b.contexts()[0].newPage();
  await n.goto('https://brightleaf.app.n8n.cloud/home/credentials'); await n.waitForTimeout(5000);
  console.log(await n.$$eval('[data-test-id="resources-list-item"]', (els) => els.map((e) => e.textContent!.replace(/\s+/g, ' ').trim().slice(0, 110))));
  await n.close(); process.exit(0);
})();
