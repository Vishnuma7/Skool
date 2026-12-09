import {connect} from './cdp';
(async () => {
  const b = await connect(); const n = await b.contexts()[0].newPage();
  await n.goto('https://brightleaf.app.n8n.cloud/home/executions'); await n.waitForTimeout(6000);
  await n.click('[data-test-id="executions-filter-button"]'); await n.waitForTimeout(1500);
  console.log(await n.$$eval('[data-test-id*="filter"]', (els) => els.filter((e) => (e as HTMLElement).offsetParent).map((e) => e.getAttribute('data-test-id') + ':' + e.tagName)));
  await n.screenshot({path: 'work/recon/r_exfilter.jpg', type: 'jpeg', quality: 60});
  await n.close(); process.exit(0);
})();
