import {connect} from './cdp';
(async () => {
  const b = await connect(); const p = b.contexts()[0].pages().find((x) => x.url().includes('odoo.com'))!;
  await p.goto('https://brightleaf-supplies.odoo.com/odoo', {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(5000);
  console.log('url', p.url());
  const info = await p.evaluate(async () => {
    const r = await fetch('/web/session/get_session_info', {method: 'POST', headers: {'content-type': 'application/json'}, body: '{"jsonrpc":"2.0","params":{}}'});
    const j = await r.json(); const s = j.result || {};
    return {uid: s.uid, name: s.name, login: s.username, version: s.server_version, exp: s.expiration_date, reason: s.expiration_reason, db: s.db};
  });
  console.log(JSON.stringify(info));
  await b.close();
})();
