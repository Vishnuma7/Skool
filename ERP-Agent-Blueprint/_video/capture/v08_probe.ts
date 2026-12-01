import {open} from './v08_util';
import {prep} from './snap';
(async () => {
  const {p} = await open(); await prep(p);
  const r = await p.evaluate(() => {
    const out: string[] = [];
    for (const e of document.querySelectorAll('[data-test-id]')) {
      const id = e.getAttribute('data-test-id')!; const b = e.getBoundingClientRect();
      if (b.width > 0 && b.top > 600 && /chat|log|panel|resiz|session|message|tree|overview/i.test(id)) out.push(`${id} ${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.width)}x${Math.round(b.height)}`);
    }
    for (const e of document.querySelectorAll('[class*=resiz], [class*=Resiz]')) { const b = e.getBoundingClientRect(); if (b.width) out.push('RES ' + e.className.toString().slice(0, 60) + ` ${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.width)}x${Math.round(b.height)}`); }
    return [...new Set(out)].join('\n');
  });
  console.log(r); process.exit(0);
})();
