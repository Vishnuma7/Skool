// List every cursor click (global seconds) of a video's screen sections. usage: npx tsx tools_clicks.ts 06|07
import fs from 'fs';
const V = process.argv[2];
(async () => {
  const tl: any = await import(`./src/v${V}/timeline`);
  const sc: any = await import(`./src/v${V}/screens`);
  const SECTIONS = V === '06' ? sc.SECTIONS6 : sc.SECTIONS7;
  const out: {t: number; sec: string; i: number; tab?: string; shot?: string; key?: string; x?: number; y?: number}[] = [];
  for (const it of tl.fullLayout()) {
    if (it.seg.kind !== 'screen') continue;
    const {starts} = tl.beatLayout(it.seg.beats);
    const el: any = SECTIONS[it.seg.section]({starts});
    (el.props.keys ?? []).forEach((k: any, i: number) => { if (k.click) out.push({t: +(it.from / 30 + k.t).toFixed(2), sec: it.seg.id, i, tab: k.tab, shot: k.shot, key: k.key, x: k.x, y: k.y}); });
  }
  fs.writeFileSync(`work/v${V}/clicks.json`, JSON.stringify(out, null, 1));
  console.log(out.length, 'clicks');
  console.log(out.map((c) => `s${(c.t + 0.03).toFixed(2)}`).join(' '));
})();
