// Minimal obs-websocket v5 client. CLI: npx tsx tools_obs.ts <RequestType> ['{json data}'] ...more pairs
// Password is read from OBS's own config (never printed).
import WebSocket from 'ws';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

const cfg = JSON.parse(fs.readFileSync(path.join(process.env.APPDATA!, 'obs-studio/plugin_config/obs-websocket/config.json'), 'utf8'));
const sha = (s: string) => crypto.createHash('sha256').update(s).digest('base64');

export const obs = (): Promise<{req: (t: string, d?: any) => Promise<any>; close: () => void}> =>
  new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://127.0.0.1:${cfg.server_port}`);
    const pending = new Map<string, (v: any) => void>();
    let n = 0;
    ws.on('error', reject);
    ws.on('message', (raw) => {
      const m = JSON.parse(String(raw));
      if (m.op === 0) {
        const a = m.d.authentication;
        const d: any = {rpcVersion: 1, eventSubscriptions: 0};
        if (a) d.authentication = sha(sha(cfg.server_password + a.salt) + a.challenge);
        ws.send(JSON.stringify({op: 1, d}));
      } else if (m.op === 2) {
        resolve({
          req: (t, data = {}) => new Promise((res) => { const id = String(++n); pending.set(id, res); ws.send(JSON.stringify({op: 6, d: {requestType: t, requestId: id, requestData: data}})); }),
          close: () => ws.close(),
        });
      } else if (m.op === 7) {
        pending.get(m.d.requestId)?.({ok: m.d.requestStatus.result, code: m.d.requestStatus.code, comment: m.d.requestStatus.comment, data: m.d.responseData});
      }
    });
  });

if (require.main === module) {
  (async () => {
    const o = await obs();
    const a = process.argv.slice(2);
    for (let i = 0; i < a.length; i++) {
      const t = a[i];
      const d = a[i + 1]?.startsWith('{') ? JSON.parse(a[++i]) : {};
      console.log(t, JSON.stringify(await o.req(t, d)).slice(0, 1500));
    }
    o.close();
  })();
}
