// usage: npx tsx capture/v10_q.ts '<model>' '<domain json>' '<fields json>'   (read-only search_read as the admin session)
import {page} from './v10_lib';
(async () => {
  const [model, dom, fields] = process.argv.slice(2);
  const {b, p} = await page('odoo.com');
  console.log('page', p.url());
  const r = await p.evaluate(async ({model, dom, fields}) => {
    const r = await fetch('/web/dataset/call_kw', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({jsonrpc: '2.0', params: {model, method: 'search_read', args: [JSON.parse(dom), JSON.parse(fields)], kwargs: {context: {active_test: false}}}})});
    const j = await r.json(); return j.result ?? j.error?.data?.message;
  }, {model, dom, fields});
  console.log(JSON.stringify(r));
  await b.close();
})();
