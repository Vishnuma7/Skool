import {open} from './v07_util';
import {n8n} from './cdp';
(async () => { const {p} = await open(); const r: any = await n8n(p, 'GET', '/workflows'); console.log(r.json.data.map((w: any) => [w.id, w.name, w.active, w.createdAt])); process.exit(0); })();
