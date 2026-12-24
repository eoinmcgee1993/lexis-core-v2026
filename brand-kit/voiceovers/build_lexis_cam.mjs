// "LEXIS on camera": 9:16 reels where LEXIS herself says the line, in the first
// person, lip-synced, over the "voice call" card layout the owner supplied as a
// reference on 15 Dec 2026 (the Digital Renaissance "LEXIS reads the ad" clip,
// brand-kit/dr-hiring/hiring/reads.mjs). This is that layout in LEXIS's own
// palette: navy canvas, teal accent, white caption pills, and amber only on the
// one call to action, as brand-kit/README.md reserves it.
//
// Why this exists beside build_vo_reels.py: that builder puts a third-person
// narrator over a still portrait. The owner's verdict on 15 Dec was that it
// neither sounds like LEXIS nor is a video.
//
// Rebuilt 24 Dec 2026. The first six used the Aom voice and free MuseTalk
// lip-sync; the owner rejected both. These use the live-lesson voice (marin,
// record_realtime.mjs) and HeyGen Avatar 6 Turbo from a studio portrait, both
// approved by the owner on the 7-Eleven reel.
//
// Usage (from the repo root):
//   node brand-kit/voiceovers/build_lexis_cam.mjs <key> [<key> ...]   (no key = all)
//   PREVIEW=3,9,15 node brand-kit/voiceovers/build_lexis_cam.mjs th-grab
//       writes stills of those seconds to $OUT_DIR (default: ./lexis-cam/preview)
//
// Inputs, in lexis-cam/ next to this file:
//   vo-live-<key>.mp3    the voice; vo-cam-<key>.mp3 wins where it exists
//                        (swap_trial_line.py says why three reels have one)
//   talking/<key>.mp4    the lip-synced video made from vo-live-<key>.mp3
// Output: lexis-cam-<key>.mp4 in this folder.
//
// Cue times are in seconds of the voice file: phrase edges from ffmpeg
// silencedetect, matched to words with whisper-1 timestamps. Re-record a take
// and they must be re-read.
//
// Layout keeps everything readable above y=1520: TikTok's own buttons cover the
// bottom ~400px of a 1920px frame (same rule as build_vo_reels.py).
//
// Disclosure: until 16 Dec 2026 the card said "คู่สนทนาเสมือน · Virtual
// conversation partner" the whole time and she said it in her first sentence.
// The owner found that clunky and asked for the card to say only "LEXIS".
// The disclosure moved to the post itself: every one of these reels must go
// out with TikTok's own "AI-generated" content label switched on, because the
// face is photorealistic. Scripts still never claim she is a person (no "I'm a
// teacher", no human back-story); root CLAUDE.md.
import { readFileSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '../..');
const require = createRequire(join(repo, 'frontend/package.json'));
const { chromium } = require('playwright-core');
const { TRIAL } = await import(pathToFileURL(join(repo, 'frontend/src/content/facts.js')).href);

// The trial line is spoken audio in every take ("สิบห้านาที", "ไม่ต้องผูกบัตร"),
// so it cannot follow facts.js the way page copy does. Fail loudly instead of
// publishing a stale number, as HeroVideo.jsx records for the website clip.
if (TRIAL.minutes !== 15 || TRIAL.cardRequired !== false) {
  throw new Error(`facts.js trial is now ${TRIAL.minutes} min, card ${TRIAL.cardRequired}: every take in lexis-cam/ says "fifteen minutes, no card". Re-record before building.`);
}

const FONTS = join(repo, 'frontend/public/fonts');
const MARK = pathToFileURL(join(repo, 'brand-kit/logo/lexis-mark-glyph-dark-1024.png')).href;
const f = (p) => pathToFileURL(join(FONTS, p)).href;

// `|` in text is a line break. q = [start, label, English line, Thai meaning].
// The meaning is there because the voice sets the scene in Thai but never
// translates the line, and the line is what the viewer is meant to take away.
// t = [start, end] in voice-file seconds.
const HELLO = 'สวัสดีค่ะ|ฉันชื่อเล็กซิส', PRACTISE = 'มาซ้อมพูดกับฉันนะคะ';
const REELS = {
  'th-7eleven': {
    head: 'ภาษาอังกฤษ|ในเซเว่น',
    cap: [[0, 2.64, HELLO], [3.35, 6.53, 'ยืนอยู่ในเซเว่น|แล้วนักท่องเที่ยวถามว่า'], [9.24, 11.77, 'ชี้ได้|แต่พูดไม่ออกใช่ไหมคะ?'],
          [12.42, 13.79, 'ตอบแค่นี้ก็พอค่ะ'], [17.59, 19.22, PRACTISE]],
    q: [[7.15, 'A tourist asks', 'Where’s the sunscreen?', 'ครีมกันแดดอยู่ตรงไหน'], [14.48, 'You can say', 'It’s just over there, by the door.', 'อยู่ตรงนั้นเอง ข้างประตู']],
    cta: 19.81,
  },
  'th-grab': {
    head: 'ผู้โดยสารต่างชาติ|ขึ้นรถคุณ',
    cap: [[0, 2.68, HELLO], [3.62, 6.84, 'ผู้โดยสารต่างชาติขึ้นรถ|ทักว่าอะไรดีคะ?'], [10.65, 12.5, 'ถึงที่หมายแล้วก็บอกว่า'], [15.89, 17.48, PRACTISE]],
    q: [[7.55, 'You greet', 'Hi! Going to Silom, right?', 'สวัสดี ไปสีลมใช่ไหม'], [12.97, 'At the destination', 'Here we are. Have a nice day!', 'ถึงแล้ว ขอให้เป็นวันที่ดี']],
    cta: 18.17,
  },
  'th-coffee': {
    head: 'รับออร์เดอร์กาแฟ|เป็นภาษาอังกฤษ',
    cap: [[0, 2.41, HELLO], [3.11, 4.91, 'ลูกค้าต่างชาติสั่งว่า'], [8.24, 11.23, 'ฟังออก แต่ถามกลับ|ไม่ถูกใช่ไหมคะ?'], [12.49, 13.48, 'ลองพูดว่า'], [16.42, 17.89, PRACTISE]],
    q: [[5.44, 'A customer orders', 'Can I get an iced latte, less sweet?', 'ขอลาเต้เย็น หวานน้อย'], [13.7, 'You ask back', 'Sure! For here or to go?', 'ได้เลย ทานที่นี่หรือกลับบ้าน']],
    cta: 18.34,
  },
  'th-directions': {
    head: 'บอกทาง|เป็นภาษาอังกฤษ',
    cap: [[0, 2.45, HELLO], [2.89, 4.34, 'นักท่องเที่ยวถามว่า'], [8.76, 11.55, 'รู้ทาง แต่อธิบาย|ไม่ถูกใช่ไหมคะ?'], [12.2, 12.84, 'ตอบว่า'], [16.8, 18.3, PRACTISE]],
    q: [[4.73, 'A tourist asks', 'Excuse me, how do I get to the BTS?', 'ขอโทษนะ ไป BTS ยังไง'], [13.2, 'You can say', 'Go straight, then turn left at the corner.', 'เดินตรงไป แล้วเลี้ยวซ้ายตรงหัวมุม']],
    cta: 19.0,
  },
  'th-colleague': {
    head: 'คุยเล่นกับ|เพื่อนร่วมงานต่างชาติ',
    cap: [[0, 2.4, HELLO], [2.82, 4.96, 'เพื่อนร่วมงานต่างชาติ|ถามว่า'], [6.82, 7.4, 'ตอบแค่'], [7.93, 8.57, 'แล้วก็เงียบ?'], [8.94, 10.04, 'ลองต่ออีกนิดค่ะ'],
          [13.95, 15.57, 'มาซ้อมคุยกับฉันนะคะ']],
    q: [[4.96, 'A colleague asks', 'How was your weekend?', 'สุดสัปดาห์เป็นยังไงบ้าง'], [7.4, 'A short answer', 'Good', 'ดี'],
        [10.62, 'Try adding more', 'Good! I went to the beach. How about you?', 'ดีเลย ไปทะเลมา แล้วคุณล่ะ']],
    cta: 16.06,
  },
  'th-grammar-freeze': {
    head: 'พูดไม่ออก|เพราะกลัวไวยากรณ์?',
    cap: [[0, 2.42, HELLO], [2.8, 6.01, 'เคยหยุดพูดกลางประโยค|เพราะกลัวไวยากรณ์ผิดไหมคะ?'], [8.35, 10.11, 'ส่วนใหญ่เขาก็เข้าใจนะคะ'], [10.64, 12.01, 'แก้ทีละนิดก็พอ'], [14.61, 16.23, PRACTISE]],
    q: [[6.63, 'You say', 'Me go yesterday', ''], [12.43, 'Try this', 'I went yesterday.', 'ฉันไปเมื่อวาน']],
    cta: 16.69,
  },
};

// 25 because the lip-synced videos are 25 fps: at 30 every fifth frame repeats.
const FPS = 25, LEAD = 0.6, TAIL = 2.4;
const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(REELS);
const previewTimes = process.env.PREVIEW ? process.env.PREVIEW.split(',').map(Number) : null;
const dir = join(here, 'lexis-cam');
const br = (s) => s.replace(/\|/g, '<br>');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

for (const key of keys) {
  const R = REELS[key];
  if (!R) throw new Error(`unknown reel ${key}; have ${Object.keys(REELS).join(', ')}`);
  const swapped = join(dir, `vo-cam-${key}.mp3`);
  const vo = existsSync(swapped) ? swapped : join(dir, `vo-live-${key}.mp3`);
  const talking = join(dir, 'talking', `${key}.mp4`);
  if (!existsSync(talking)) throw new Error(`${talking} missing: make the lip-synced video first`);
  const voDur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vo]).toString();
  const DUR = Math.ceil((LEAD + voDur + TAIL) * 10) / 10;

  // Loudness per video frame, 0..1, from the real audio: drives the waveform.
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', vo, '-ac', '1', '-ar', '12000', '-f', 's16le', '-'], { maxBuffer: 1 << 28 });
  const per = 12000 / FPS, level = [];
  for (let fr = 0; fr * per < pcm.length / 2; fr++) {
    let s = 0, n = 0;
    for (let i = Math.floor(fr * per); i < Math.min(pcm.length / 2, Math.floor((fr + 1) * per)); i++) { const v = pcm.readInt16LE(i * 2) / 32768; s += v * v; n++; }
    level.push(n ? Math.min(1, Math.sqrt(s / n) * 5) : 0);
  }

  const caps = R.cap.map(([a, e, t]) => [a + LEAD, e + LEAD, br(esc(t))]);
  // Cards: intro (her topic), one per English line, then the amber call to action.
  const cards = [];
  cards.push([0, `<div class=h>${br(esc(R.head))}</div>`]);
  R.q.forEach(([t, label, text, th]) => cards.push([t + LEAD - 0.15, `<div class=lab>${esc(label)}</div><div class="en${text.length > 30 ? ' long' : ''}">“${esc(text)}”</div>${th ? `<div class=th>${esc(th)}</div>` : ''}`]));
  cards.push([R.cta + LEAD, `<div class=cta><b>ทดลองฟรี ${TRIAL.minutes} นาที</b><span>ไม่ต้องผูกบัตร</span></div><div class=url>learnwithlexis.com</div>`]);

  const css = `
@font-face{font-family:Fraunces;src:url(${f('fraunces-600-var.woff2')});font-weight:600}
@font-face{font-family:'IBM Plex Sans Thai';src:url(${f('ibm-plex-sans-thai-400.woff2')});font-weight:400}
@font-face{font-family:'IBM Plex Sans Thai';src:url(${f('ibm-plex-sans-thai-600.woff2')});font-weight:600}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:#050B14}
body{font-family:'IBM Plex Sans Thai',sans-serif;color:#fff;position:relative}
#bg{position:absolute;inset:0;background:radial-gradient(900px 700px at 90% 0%,rgba(13,148,136,.30),transparent 70%),radial-gradient(900px 700px at 0% 100%,rgba(13,148,136,.16),transparent 70%),#050B14}
#top{position:absolute;left:0;right:0;top:70px;display:flex;justify-content:space-between;align-items:center;padding:0 70px}
#top .live{display:flex;align-items:center;gap:14px;font-size:30px;font-weight:600;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.15);border-radius:999px;padding:10px 26px}
#top .dot{width:16px;height:16px;border-radius:50%;background:#ff5a4f}
#top .time{font-variant-numeric:tabular-nums;color:#94a3b8}
#top img{width:110px;height:110px}
#card{position:absolute;left:150px;top:200px;width:780px;height:840px;border-radius:56px;overflow:hidden;box-shadow:0 40px 120px rgba(0,0,0,.6),0 0 0 3px rgba(20,184,166,.65)}
/* The studio portrait has a third of the frame empty above her head, so the
   card crops in on the face; the slow push in render() starts from here. */
#card video{width:100%;height:100%;object-fit:cover;object-position:50% 60%;transform-origin:50% 42%}
#card:after{content:"";position:absolute;inset:auto 0 0 0;height:320px;background:linear-gradient(transparent,rgba(0,0,0,.82))}
#name{position:absolute;left:46px;bottom:150px;z-index:2;font-size:44px;font-weight:600}
#name small{display:block;font-size:26px;font-weight:400;color:#e2e8f0;margin-top:2px}
#wave{position:absolute;left:46px;right:46px;bottom:52px;height:80px;z-index:2;display:flex;align-items:center;gap:7px}
#wave i{flex:1;background:#14B8A6;border-radius:6px;min-height:6px}
#cap{position:absolute;left:60px;right:60px;top:1062px;text-align:center;min-height:130px}
#cap span{display:inline-block;background:#fff;color:#1E293B;font-size:44px;font-weight:600;line-height:1.35;padding:12px 28px;border-radius:18px}
.fact{position:absolute;left:70px;right:70px;top:1242px;opacity:0}
.lab{font-size:30px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#2DD4BF;margin-bottom:12px}
.h{font-weight:600;font-size:76px;line-height:1.15;color:#fff}
.en{font-family:Fraunces,serif;font-weight:600;font-size:64px;line-height:1.18;color:#fff}
.en.long{font-size:58px}
.th{margin-top:12px;font-size:42px;line-height:1.3;color:#cbd5e1}
.cta{display:inline-flex;flex-direction:column;gap:2px;background:#FF9E00;color:#050B14;border-radius:28px;padding:22px 44px}
.cta b{font-size:64px;font-weight:600;line-height:1.15}.cta span{font-size:40px;font-weight:600}
.url{margin-top:10px;font-size:38px;font-weight:600;color:#94a3b8}
#prog{position:absolute;left:0;bottom:0;height:10px;background:#14B8A6}
`;
  // This Chromium has no H.264. VP9 with every frame a keyframe, so each seek
  // lands on exactly the frame asked for; drift here would undo the lip-sync.
  const tmp = join(dir, `.frames-${key}`);
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const faceFile = join(tmp, 'face.webm');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', talking, '-an', '-vf', `fps=${FPS},scale=1072:-2`, '-c:v', 'libvpx-vp9', '-crf', '24', '-b:v', '0', '-g', '1', '-deadline', 'realtime', '-cpu-used', '7', faceFile]);
  const face = pathToFileURL(faceFile).href;
  const html = `<!doctype html><html lang=th><head><meta charset=utf-8><style>${css}</style></head><body><div id=bg></div>
<div id=top><div class=live><span class=dot></span>LEXIS · voice call <span class=time id=clock>0:00</span></div><img src="${MARK}"></div>
<div id=card><video id=face src="${face}" muted playsinline preload=auto></video><div id=name>LEXIS</div><div id=wave>${'<i></i>'.repeat(36)}</div></div>
<div id=cap><span></span></div>
${cards.map(([t, h], i) => `<div class=fact data-t=${t} data-e=${cards[i + 1] ? cards[i + 1][0] : DUR + 1}>${h}</div>`).join('')}
<div id=prog></div>
<script>
const caps = ${JSON.stringify(caps)}, level = ${JSON.stringify(level.map((x) => +x.toFixed(3)))}, LEAD = ${LEAD}, DUR = ${DUR}, FPS = ${FPS};
const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const bars = [...document.querySelectorAll('#wave i')];
window.render = (t) => {
  document.getElementById('face').style.transform = 'scale(' + (1.5 + 0.04 * t / DUR) + ')';
  const fr = Math.round((t - LEAD) * FPS), lv = fr >= 0 && fr < level.length ? level[fr] : 0;
  bars.forEach((b, i) => {
    const shape = 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + fr * 0.35 + Math.sin(i)));
    b.style.height = Math.max(6, 80 * lv * shape) + 'px';
    b.style.opacity = 0.45 + 0.55 * Math.min(1, lv * 1.5);
  });
  const s = Math.floor(t); document.getElementById('clock').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const c = caps.find(([a, e]) => t >= a - 0.05 && t <= e + 0.25), cap = document.querySelector('#cap span');
  cap.innerHTML = c ? c[2] : ''; cap.style.display = c ? '' : 'none';
  for (const el of document.querySelectorAll('.fact')) {
    const a = +el.dataset.t, e = +el.dataset.e;
    const o = t < a || t > e ? 0 : Math.min(ease((t - a) / 0.35), ease((e - t) / 0.25));
    el.style.opacity = o; el.style.transform = 'translateY(' + (1 - ease((t - a) / 0.45)) * 40 + 'px)';
  }
  document.getElementById('prog').style.width = (100 * t / DUR) + '%';
};
window.seek = (t) => new Promise((res) => {
  const v = document.getElementById('face');
  const want = Math.min(v.duration - 0.02, Math.max(0, t - LEAD));
  if (Math.abs(v.currentTime - want) < 0.001) return res();
  v.addEventListener('seeked', () => res(), { once: true });
  v.currentTime = want;
});
</script></body></html>`;

  writeFileSync(join(tmp, 'page.html'), html);
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--allow-file-access-from-files'] });
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.goto(pathToFileURL(join(tmp, 'page.html')).href, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForFunction(() => document.getElementById('face').readyState >= 2);
  // The y=1520 rule above, enforced. The Thai meanings pushed the two-line
  // cards past it once without anyone noticing (Codex, PR #176).
  const low = await pg.evaluate(() => Math.max(...[...document.querySelectorAll('.fact')].map((e) => e.offsetTop + e.offsetHeight)));
  if (low > 1520) throw new Error(`${key}: a card ends at y=${low}, under TikTok's buttons (limit 1520)`);
  console.log(key, 'lowest card edge', low);
  if (previewTimes) {
    const out = process.env.OUT_DIR || join(dir, 'preview');
    mkdirSync(out, { recursive: true });
    for (const t of previewTimes) {
      await pg.evaluate(async (t) => { await window.seek(t); window.render(t); }, t);
      await pg.screenshot({ path: join(out, `${key}-${t}.png`) });
    }
  } else {
    const n = Math.round(DUR * FPS);
    for (let i = 0; i < n; i++) {
      await pg.evaluate(async (t) => { await window.seek(t); window.render(t); }, i / FPS);
      await pg.screenshot({ path: join(tmp, `f${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
      if (i % 200 === 0) console.log(`${key} ${i}/${n}`);
    }
    const out = join(here, `lexis-cam-${key}.mp4`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(tmp, 'f%05d.jpg'), '-i', vo,
      '-filter_complex', `[1:a]adelay=${LEAD * 1000}|${LEAD * 1000},apad[a]`, '-map', '0:v', '-map', '[a]', '-t', String(DUR),
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '160k', out]);
    console.log('wrote', out, `(${DUR}s)`);
  }
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
