import {connect, n8n} from './cdp';
import {n8nTab} from './v10_lib';
(async () => {
  const b = await connect(); const p = await n8nTab(b);
  const w = ((await n8n(p, 'GET', '/workflows')) as any).json.data as any[];
  for (const x of w.filter((x) => /Stocky – |Stocky$/.test(x.name))) console.log(x.id, x.active ? 'ON ' : 'off', x.createdAt, x.name, x.nodes?.length ?? '');
  console.log('open tabs', b.contexts()[0].pages().map((q) => q.url()));
  await b.close();
})();
