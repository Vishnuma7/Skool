// Talk to NVIDIA Broadcast via its bundled MCP bridge (stdio JSON-RPC).
// CLI: npx tsx tools_nvb.ts list                      -> list tools
//      npx tsx tools_nvb.ts call <tool> '<json args>'  -> call a tool (pairs may repeat)
import {spawn} from 'child_process';

const EXE = 'C:\\Program Files\\NVIDIA Corporation\\NVIDIA Broadcast\\NvBroadcastMCP.exe';
export const nvb = () => {
  const p = spawn(EXE, [], {stdio: ['pipe', 'pipe', 'pipe']});
  let buf = '';
  let id = 0;
  const pending = new Map<number, (v: any) => void>();
  p.stdout.on('data', (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line) continue;
      try { const m = JSON.parse(line); if (m.id != null && pending.has(m.id)) { pending.get(m.id)!(m); pending.delete(m.id); } } catch {}
    }
  });
  p.stderr.on('data', (d) => process.stderr.write(String(d)));
  const rpc = (method: string, params: any = {}) => new Promise<any>((res) => { const k = ++id; pending.set(k, res); p.stdin.write(JSON.stringify({jsonrpc: '2.0', id: k, method, params}) + '\n'); });
  const init = async () => {
    const r = await rpc('initialize', {protocolVersion: '2025-06-18', capabilities: {}, clientInfo: {name: 'fl-video', version: '1'}});
    p.stdin.write(JSON.stringify({jsonrpc: '2.0', method: 'notifications/initialized'}) + '\n');
    return r;
  };
  return {rpc, init, close: () => p.kill()};
};

if (require.main === module) {
  (async () => {
    const c = nvb();
    const r = await c.init();
    const a = process.argv.slice(2);
    if (a[0] === 'list') {
      console.log('server:', JSON.stringify(r.result?.serverInfo ?? r.error));
      const t = await c.rpc('tools/list');
      for (const x of t.result?.tools ?? []) console.log('\n##', x.name, '-', x.description, '\n', JSON.stringify(x.inputSchema));
      if (t.error) console.log(JSON.stringify(t.error));
    } else if (a[0] === 'call') {
      for (let i = 1; i < a.length; i += 2) {
        const out = await c.rpc('tools/call', {name: a[i], arguments: a[i + 1] ? JSON.parse(a[i + 1]) : {}});
        console.log('>>', a[i], JSON.stringify(out.result ?? out.error).slice(0, 3000));
      }
    }
    c.close();
  })();
}
