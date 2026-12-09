import {connect} from './cdp';
import {clean} from './v05_lib';
(async () => {
  const b = await connect(); const n = await b.contexts()[0].newPage();
  await n.goto('https://brightleaf.app.n8n.cloud/workflow/u413JeQfKx6eATIV'); await n.waitForTimeout(6000); await clean(n);
  console.log('assistant open?', await n.locator('textarea[placeholder*="automate"]:visible').count());
  await n.click('[data-test-id="workflow-chat-button"]'); await n.waitForTimeout(2500);
  console.log(await n.$$eval('textarea', (els) => els.map((e) => [e.getAttribute('placeholder'), e.getAttribute('data-test-id'), (e as HTMLElement).offsetParent ? 'vis' : 'hid', e.closest('[data-test-id]')?.getAttribute('data-test-id')].join(' | '))));
  await n.screenshot({path: 'work/recon/r_chat.jpg', type: 'jpeg', quality: 60});
  await n.close(); process.exit(0);
})();
