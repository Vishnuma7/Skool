// close every capture-Chrome tab except one n8n and one Odoo tab (frees memory)
import {connect} from './cdp';
(async () => {
  const b = await connect(); const ps = b.contexts()[0].pages(); const keep = new Set<string>(); let closed = 0;
  for (const p of ps) { const h = new URL(p.url()).host || 'blank'; if (keep.has(h) || h === 'blank') { await p.close(); closed++; } else keep.add(h); }
  console.log('closed', closed, 'kept', [...keep]); await b.close();
})();
