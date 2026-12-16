// "LEXIS on camera": 9:16 reels where LEXIS herself says the line, in the first
// person, lip-synced, over the "voice call" card layout the owner supplied as a
// reference on 15 Dec 2026 (the Digital Renaissance "LEXIS reads the ad" clip,
// brand-kit/dr-hiring/hiring/reads.mjs). This is that layout in LEXIS's own
// palette: navy canvas, teal accent, white caption pills, and amber only on the
// one call to action, as brand-kit/README.md reserves it.
//
// Why this exists beside build_vo_reels.py: that builder puts a third-person
// narrator over a still portrait. The owner's verdict on 15 Dec was that it
// neither sounds like LEXIS nor is a video. Here the voice is Aom (the repo's
// Thai voice for LEXIS) speaking as LEXIS, and the face is her real website
// footage lip-synced to it (LIPSYNC-SETUP.md).
//
// Usage (from the repo root):
//   node brand-kit/voiceovers/build_lexis_cam.mjs <key> [<key> ...]   (no key = all)
//   PREVIEW=3,9,15 node brand-kit/voiceovers/build_lexis_cam.mjs th-grab
//       writes stills of those seconds to $OUT_DIR (default: ./lexis-cam/preview)
//
// Inputs, in lexis-cam/ next to this file:
//   vo-<key>.mp3         ElevenLabs eleven_v4, Aom, the first-person script in
//                        brand-kit/social-os/2026-12-week-1/LEXIS-ON-CAMERA.md
//   <key>-face.webm      MuseTalk output for that audio, re-encoded to VP9 (this
//                        Chromium has no H.264). Made by LIPSYNC-SETUP.md.
// Output: lexis-cam-<key>.mp4 in this folder.
//
// Cue times below are in seconds of the voice file, read from the word
// alignment ElevenLabs returned with each take (the tag-delimited pauses are
// real silences; they were checked with ffmpeg silencedetect on the first
// test take). Re-record a take and its times must be re-read.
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

// `|` in text is a line break. Quotes are the English line she says.
// t = [start, end] in voice-file seconds. cards: [start, html-key, ...].
const REELS = {
  'th-7eleven': {
    head: 'ภาษาอังกฤษ|ในเซเว่น',
    cap: [[0.16, 3.04, 'ฉันชื่อเล็กซิส|เป็นคู่สนทนาเสมือนค่ะ'], [3.84, 6.72, 'ยืนอยู่ในเซเว่น|แล้วนักท่องเที่ยวถามว่า'],
          [9.12, 13.12, 'ชี้ได้ แต่พูดไม่ออกใช่ไหมคะ?|ตอบแค่นี้ก็พอค่ะ'], [16.08, 18.32, 'มาซ้อมพูดกับฉัน|ก่อนเจอของจริงนะคะ']],
    q: [[7.0, 'A tourist asks', 'Where’s the sunscreen?'], [13.4, 'You can say', 'It’s just over there, by the door.']],
    cta: 18.7,
  },
  'th-grab': {
    head: 'ผู้โดยสารต่างชาติ|ขึ้นรถคุณ',
    cap: [[0.16, 3.04, 'ฉันชื่อเล็กซิส|เป็นคู่สนทนาเสมือนค่ะ'], [3.6, 8.12, 'ขับแกร็บอยู่ แล้วผู้โดยสาร|เป็นชาวต่างชาติ ทักว่าอะไรดีคะ?'],
          [10.88, 12.56, 'ถึงที่หมายแล้วก็บอกว่า'], [15.44, 17.84, 'มาซ้อมพูดกับฉัน|ก่อนรับงานถัดไปนะคะ']],
    q: [[8.3, 'You greet', 'Hi! Going to Silom, right?'], [12.8, 'At the destination', 'Here we are. Have a nice day!']],
    cta: 18.2,
  },
  'th-coffee': {
    head: 'รับออร์เดอร์กาแฟ|เป็นภาษาอังกฤษ',
    cap: [[0.16, 3.04, 'ฉันชื่อเล็กซิส|เป็นคู่สนทนาเสมือนค่ะ'], [4.08, 7.28, 'ลูกค้าต่างชาติเดินเข้าร้านกาแฟ|แล้วสั่งว่า'],
          [10.64, 14.24, 'ฟังออก แต่ถามกลับไม่ถูกใช่ไหมคะ?|ลองพูดว่า'], [16.96, 18.96, 'มาซ้อมพูดกับฉัน|ก่อนเปิดร้านนะคะ']],
    q: [[7.5, 'A customer orders', 'Can I get an iced latte, less sweet?'], [14.5, 'You ask back', 'Sure! For here or to go?']],
    cta: 19.2,
  },
  'th-directions': {
    head: 'บอกทาง|เป็นภาษาอังกฤษ',
    cap: [[0.16, 3.04, 'ฉันชื่อเล็กซิส|เป็นคู่สนทนาเสมือนค่ะ'], [4.0, 6.48, 'นักท่องเที่ยวหลงทาง|เดินมาถามว่า'],
          [10.56, 13.92, 'รู้ทาง แต่อธิบายไม่ถูกใช่ไหมคะ?|ตอบว่า'], [17.68, 20.16, 'มาซ้อมพูดกับฉัน|ก่อนเจอคำถามต่อไปนะคะ']],
    q: [[6.8, 'A tourist asks', 'Excuse me, how do I get to the BTS?'], [14.2, 'You can say', 'Go straight, then turn left at the corner.']],
    cta: 20.4,
  },
  'th-colleague': {
    head: 'คุยเล่นกับ|เพื่อนร่วมงานต่างชาติ',
    cap: [[0.24, 3.12, 'ฉันชื่อเล็กซิส|เป็นคู่สนทนาเสมือนค่ะ'], [3.84, 6.88, 'เจอเพื่อนร่วมงานต่างชาติหน้าลิฟต์|เขาถามว่า'],
          [8.8, 9.44, 'ตอบแค่'], [10.4, 11.68, 'แล้วก็เงียบใช่ไหมคะ?'], [12.56, 13.52, 'ลองต่ออีกนิดค่ะ'],
          [17.36, 19.92, 'มาซ้อมคุยเล่นกับฉัน|ก่อนเจอกันวันจันทร์นะคะ']],
    q: [[7.0, 'A colleague asks', 'How was your weekend?'], [9.6, 'A short answer', 'Good'], [13.8, 'Try adding more', 'Good! I went to the beach. How about you?']],
    cta: 20.15,
  },
  'th-grammar-freeze': {
    head: 'พูดไม่ออก|ไม่ใช่เพราะไวยากรณ์',
    cap: [[0.16, 3.12, 'ฉันชื่อเล็กซิส|เป็นคู่สนทนาเสมือนค่ะ'], [3.92, 7.84, 'เคยพูดไปครึ่งประโยคแล้วหยุด|เพราะกลัวไวยากรณ์ผิดไหมคะ?'],
          [10.2, 13.92, 'ส่วนใหญ่เขาก็เข้าใจนะคะ|เพราะคนฟังสนใจความหมาย'], [14.56, 15.92, 'แก้ทีละนิดก็พอค่ะ'], [18.16, 19.36, 'มาซ้อมพูดกับฉันนะคะ']],
    q: [[8.0, 'You say', 'Me go yesterday'], [16.2, 'Try this', 'I went yesterday.']],
    cta: 19.55,
  },
};

const FPS = 30, LEAD = 0.6, TAIL = 2.4;
const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(REELS);
const previewTimes = process.env.PREVIEW ? process.env.PREVIEW.split(',').map(Number) : null;
const dir = join(here, 'lexis-cam');
const br = (s) => s.replace(/\|/g, '<br>');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

for (const key of keys) {
  const R = REELS[key];
  if (!R) throw new Error(`unknown reel ${key}; have ${Object.keys(REELS).join(', ')}`);
  const vo = join(dir, `vo-${key}.mp3`);
  const faceFile = join(dir, `${key}-face.webm`);
  if (!existsSync(faceFile)) throw new Error(`${faceFile} missing: run the lip-sync (LIPSYNC-SETUP.md) and re-encode to VP9 first`);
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
  R.q.forEach(([t, label, text]) => cards.push([t + LEAD - 0.15, `<div class=lab>${esc(label)}</div><div class=en>“${esc(text)}”</div>`]));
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
#card{position:absolute;left:150px;top:200px;width:780px;height:880px;border-radius:56px;overflow:hidden;box-shadow:0 40px 120px rgba(0,0,0,.6),0 0 0 3px rgba(20,184,166,.65)}
#card video{width:100%;height:100%;object-fit:cover;object-position:50% 30%}
#card:after{content:"";position:absolute;inset:auto 0 0 0;height:320px;background:linear-gradient(transparent,rgba(0,0,0,.82))}
#name{position:absolute;left:46px;bottom:150px;z-index:2;font-size:44px;font-weight:600}
#name small{display:block;font-size:26px;font-weight:400;color:#e2e8f0;margin-top:2px}
#wave{position:absolute;left:46px;right:46px;bottom:52px;height:80px;z-index:2;display:flex;align-items:center;gap:7px}
#wave i{flex:1;background:#14B8A6;border-radius:6px;min-height:6px}
#cap{position:absolute;left:60px;right:60px;top:1105px;text-align:center;min-height:130px}
#cap span{display:inline-block;background:#fff;color:#1E293B;font-size:44px;font-weight:600;line-height:1.35;padding:12px 28px;border-radius:18px}
.fact{position:absolute;left:70px;right:70px;top:1270px;opacity:0}
.lab{font-size:30px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#2DD4BF;margin-bottom:12px}
.h{font-weight:600;font-size:76px;line-height:1.15;color:#fff}
.en{font-family:Fraunces,serif;font-weight:600;font-size:64px;line-height:1.18;color:#fff}
.cta{display:inline-flex;flex-direction:column;gap:2px;background:#FF9E00;color:#050B14;border-radius:28px;padding:22px 44px}
.cta b{font-size:64px;font-weight:600;line-height:1.15}.cta span{font-size:40px;font-weight:600}
.url{margin-top:20px;font-size:38px;font-weight:600;color:#94a3b8}
#prog{position:absolute;left:0;bottom:0;height:10px;background:#14B8A6}
`;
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
  document.getElementById('face').style.transform = 'scale(' + (1 + 0.03 * t / DUR) + ')';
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

  const tmp = join(dir, `.frames-${key}`);
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  writeFileSync(join(tmp, 'page.html'), html);
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--allow-file-access-from-files'] });
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.goto(pathToFileURL(join(tmp, 'page.html')).href, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForFunction(() => document.getElementById('face').readyState >= 2);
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
