// Free lesson stills: npx tsx tools_fl_stills.ts <outdir> <seconds> [seconds...]  (renders FreeLesson at 1280 wide, one bundle)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
const [outDir, ...secs] = process.argv.slice(2);
fs.mkdirSync(outDir, {recursive: true});
(async () => {
  const serveUrl = await bundle({entryPoint: path.resolve('src/si/index.ts'), publicDir: path.resolve('public')});
  const composition = await selectComposition({serveUrl, id: 'ShortIntroPortrait'});
  for (const s of secs) {
    const frame = Math.round(Number(s) * 30);
    const out = path.join(outDir, `t${String(s).padStart(6, '0')}.png`);
    try {
      await renderStill({serveUrl, composition, frame, output: out, scale: 0.5});
      console.log('ok', s);
    } catch (e) {
      console.log('FAIL', s, String(e).split('\n')[0].slice(0, 300));
    }
  }
})();
