import {open} from './v08_util';
import {n8n} from './cdp';
import {WF} from './v08_build';
(async () => { const {p} = await open(); const w: any = (await n8n(p, 'GET', `/workflows/${WF()}`) as any).json.data;
  console.log(w.nodes.map((n: any) => `${n.name}${n.disabled ? ' DISABLED' : ''}`).join(', ')); process.exit(0); })();
