// For each click: which view (shot) is on screen, and whether the target is a measured rect.
const V = process.argv[2];
(async () => {
  const tl: any = await import(`./src/v${V}/timeline`);
  const sc: any = await import(`./src/v${V}/screens`);
  const SECTIONS = V === '06' ? sc.SECTIONS6 : sc.SECTIONS7;
  for (const it of tl.fullLayout()) {
    if (it.seg.kind !== 'screen') continue;
    const {starts} = tl.beatLayout(it.seg.beats);
    const el: any = SECTIONS[it.seg.section]({starts});
    const views = el.props.views;
    (el.props.keys ?? []).forEach((k: any, i: number) => {
      if (!k.click) return;
      const v = views.reduce((a: any, x: any) => (k.t >= x.at - 0.01 ? x : a), views[0]);
      const next = views.find((x: any) => x.at > k.t);
      const tgt = k.tab ? `tab:${k.tab}` : k.shot ? `${k.shot}.${k.key}${k.dx || k.dy ? ` d(${k.dx ?? 0},${k.dy ?? 0})` : ''}` : `RAW(${k.x},${k.y})`;
      console.log(`${it.seg.id}#${i} t=${k.t.toFixed(2)} on=${v.shot ?? 'el'} -> next=${next?.shot ?? next?.tab ?? '-'}@${next ? (next.at - k.t).toFixed(2) : ''}  ${tgt}`);
    });
  }
})();
