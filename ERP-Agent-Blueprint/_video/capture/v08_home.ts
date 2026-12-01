import {open} from './v08_util';
(async () => { const {p} = await open(); await p.goto('https://brightleaf.app.n8n.cloud/home/workflows', {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(6000); console.log(p.url()); process.exit(0); })();
