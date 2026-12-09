import {connect} from './cdp';
(async () => {
  const b = await connect(); const p = b.contexts()[0].pages().find((x) => x.url().includes('www.odoo.com/my/databases'))!;
  const h = await p.evaluate(() => {
    const name = [...document.querySelectorAll('*')].find((e) => e.children.length === 0 && /brightleaf-supplies/.test(e.textContent || '')) as HTMLElement;
    let row: HTMLElement | null = name; for (let i = 0; i < 4 && row; i++) row = row.parentElement;
    return row?.outerHTML.replace(/\s+/g, ' ').slice(0, 2500);
  });
  console.log(h); await b.close();
})();
