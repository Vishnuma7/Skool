import {open} from './v06_util';
(async () => {
  const {p} = await open();
  if (!p.url().includes('n8n.cloud/')) { await p.goto('https://brightleaf.app.n8n.cloud/home/workflows', {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(5000); }
  const res = await p.evaluate(async () => {
    const r = await fetch('/types/nodes.json'); const all = await r.json();
    return all.filter((n: any) => /httpRequestTool|toolHttpRequest/.test(n.name)).map((n: any) => ({name: n.name, version: n.version, dn: n.displayName}));
  });
  console.log(JSON.stringify(res));
  process.exit(0);
})();
