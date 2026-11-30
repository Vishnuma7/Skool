import {connect} from './cdp';
(async () => { const b = await connect(); const p = b.contexts()[0].pages().find((x) => x.url().includes('odoo.com'))!; console.log(p.url(), await p.title()); await p.screenshot({path: 'work/v07/peek_odoo_now.png', scale: 'css'}); process.exit(0); })();
