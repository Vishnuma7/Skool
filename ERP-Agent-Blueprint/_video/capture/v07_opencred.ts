import {open} from './v06_util';
(async () => {
  const {p} = await open();
  await p.bringToFront();
  await p.goto('https://brightleaf.app.n8n.cloud/home/credentials/52EEdtw2FhHCerkg', {waitUntil: 'domcontentloaded'});
  await p.waitForTimeout(12000);
  console.log(p.url());
  await p.screenshot({path: 'work/v07/peek_cred.png', scale: 'css'});
  process.exit(0);
})();
