// Renders video.html frame by frame and encodes an H.264 MP4 with ffmpeg.
//   node scripts/render.cjs                      -> maatiandmoon-website-showcase-9x16.mp4
//   node scripts/render.cjs --stills 2,6.5,12    -> PNG stills into ./stills (for review)
//   node scripts/render.cjs --from 10 --to 15 --out clip.mp4
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > -1 ? process.argv[i + 1] : d; };
const FPS = +arg('fps', 30);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(ROOT, 'video.html'));
  await page.evaluate(() => window.ready);
  const duration = await page.evaluate(() => window.DURATION);

  const stills = arg('stills');
  if (stills) {
    const dir = arg('dir', path.join(ROOT, 'stills'));
    fs.mkdirSync(dir, { recursive: true });
    for (const s of stills.split(',')) {
      await page.evaluate(t => window.seek(t), +s);
      await page.screenshot({ path: path.join(dir, `t${(+s).toFixed(2).padStart(5, '0')}.png`) });
    }
    await browser.close();
    return;
  }

  const from = +arg('from', 0), to = Math.min(+arg('to', duration), duration);
  const out = path.resolve(ROOT, arg('out', 'maatiandmoon-website-showcase-9x16.mp4'));
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
    '-r', String(FPS), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));

  const n = Math.round((to - from) * FPS);
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    await page.evaluate(t => window.seek(t), from + i / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await done;
  await browser.close();
  console.log('wrote', out, `${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
})();
