// Eye-contact all raw takes via NVIDIA Broadcast File Processor (MCP bridge).
// npx tsx tools_ec_all.ts <Long_Intro|Short_Intro>
//  1) HEVC -> near-lossless H.264 (Broadcast can't read HEVC)  -> work/ec/h264/<take>.mp4
//  2) submit all with one batchId, wait, rename outputs        -> work/ec/out/<take>.mp4
//  Timings -> work/ec/timing_<rec>.json
import {execFileSync} from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import {nvb} from './tools_nvb';

const REC = process.argv[2] ?? 'Long_Intro';
const SRC = path.resolve('../../Intro-Video-Launch/recording', REC);
const H = path.resolve('work/ec/h264');
const OUT = path.resolve('work/ec/out');
const TMP = path.resolve('work/ec/out_raw', REC);
for (const d of [H, OUT, TMP]) fs.mkdirSync(d, {recursive: true});
const fwd = (p: string) => p.replace(/\\/g, '/');
const takes = fs.readdirSync(SRC).filter((f) => /\.mp4$/i.test(f)).map((f) => f.replace(/\.mp4$/i, ''))
  .sort((a, b) => a.localeCompare(b, undefined, {numeric: true}));
const frames = (f: string) => Number(execFileSync('ffprobe', ['-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f]).toString().trim());
const dur = (f: string) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());

(async () => {
  const t0 = Date.now();
  console.log(`${REC}: ${takes.length} takes`);
  // 1) convert
  for (const t of takes) {
    const o = path.join(H, t + '.mp4');
    if (fs.existsSync(o) && fs.statSync(o).size > 100000) continue;
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(SRC, t + '.mp4'), '-c:v', 'libx264', '-crf', '10', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', o]);
    process.stdout.write(`conv ${t} `);
  }
  const t1 = Date.now();
  console.log(`\nconvert done ${((t1 - t0) / 60000).toFixed(1)} min`);
  // 2) submit + wait
  const c = nvb();
  await c.init();
  const parse = (r: any) => r.result?.structuredContent ?? JSON.parse(r.result?.content?.[0]?.text ?? '{}');
  let batchId: string | undefined;
  const jobs: Record<string, string> = {};
  for (const t of takes) {
    let r: any;
    for (let k = 0; k < 10; k++) {
      await new Promise((res) => setTimeout(res, 1200));
      r = await c.rpc('tools/call', {name: 'submit_file_processing', arguments: {_version: 1, ...(batchId ? {batchId} : {}),
      inputPath: fwd(path.join(H, t + '.mp4')), outputFolder: fwd(TMP), effects: [{effectId: 'eye_contact'}]}});
      if (!(r.result?.isError && /Rate limit/.test(JSON.stringify(r.result)))) break;
    }
    const s = parse(r);
    if (r.result?.isError || !s.id) { console.log('SUBMIT FAIL', t, JSON.stringify(r.result ?? r.error).slice(0, 300)); continue; }
    batchId = s.batchId; jobs[t] = s.id;
  }
  console.log('submitted', Object.keys(jobs).length);
  const done: Record<string, any> = {};
  while (Object.keys(done).length < Object.keys(jobs).length) {
    await new Promise((r) => setTimeout(r, 10000));
    for (const [t, id] of Object.entries(jobs)) {
      if (done[t]) continue;
      const j = parse(await c.rpc('tools/call', {name: 'get_file_processing_jobs', arguments: {_version: 1, jobId: id}}));
      const job = j.job ?? j;
      if (['completed', 'failed', 'cancelled'].includes(job.status)) { done[t] = job; process.stdout.write(`${t}:${job.status} `); }
    }
  }
  c.close();
  const t2 = Date.now();
  // 3) rename + verify
  const report: any[] = [];
  for (const t of takes) {
    const job = done[t];
    if (!job || job.status !== 'completed') { report.push({t, ok: false, status: job?.status}); continue; }
    const dst = path.join(OUT, t + '.mp4');
    fs.copyFileSync(job.outputPath, dst);
    const a = frames(path.join(H, t + '.mp4')), b = frames(dst);
    report.push({t, ok: a === b, framesIn: a, framesOut: b, sec: dur(dst)});
  }
  const info = {rec: REC, takes: takes.length, footageSec: report.reduce((s, r) => s + (r.sec ?? 0), 0),
    convertMin: (t1 - t0) / 60000, broadcastMin: (t2 - t1) / 60000, totalMin: (Date.now() - t0) / 60000, report};
  fs.writeFileSync(`work/ec/timing_${REC}.json`, JSON.stringify(info, null, 1));
  console.log(`\n${REC}: footage ${info.footageSec.toFixed(0)} s | convert ${info.convertMin.toFixed(1)} min | broadcast ${info.broadcastMin.toFixed(1)} min | total ${info.totalMin.toFixed(1)} min`);
  console.log('bad:', report.filter((r) => !r.ok).map((r) => `${r.t}(${r.status ?? r.framesIn + '/' + r.framesOut})`).join(' ') || 'none');
  process.exit(0);
})();
