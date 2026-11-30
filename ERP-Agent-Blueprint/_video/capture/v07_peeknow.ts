import {open, peek, testIds} from './v07_util';
(async () => { const {p} = await open(); console.log(p.url()); await peek(p, 'now'); await testIds(p, /creator|ndv|name|search|trigger/i); process.exit(0); })();
