// Build the "Only in Thailand" videos: animated, narrated by LEXIS, English for visitors
// and expats, each ending on one Thai word and LEXIS's Thai practice.
//
//   node build.mjs [episode...]     render mp4s (all of them by default)
//   node build.mjs --sheet out.png  one still per beat, to check the layout
//
// Words: episodes.json. Drawings: scenes.js. Needs Playwright's Chromium and
// ffmpeg (FFMPEG, default "ffmpeg"). Her voice comes from narrate.mjs, and
// each scene starts on the cue where she starts that line. The Thai is spoken
// by a native Thai voice: see `native` in episodes.json.
//
// Safe area as in ../social/build_social.py: TikTok covers about the bottom
// 400px and a strip down the right, so nothing that must be read goes there.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../../..');
const { TRIAL } = await import(join(root, 'frontend/src/content/facts.js'));
const { markSvg } = await import(join(root, 'frontend/src/brand/lexisMark.js'));
const { chromium } = createRequire(join(root, 'frontend/package.json'))('playwright');
// "Now you say it" needs room to say it, and she runs straight on to the
// sign-off, so GAP seconds of silence go in before it. TAIL holds the end card.
const FPS = 30; const GAP = 1.2; const TAIL = 0.8;
const all = Object.fromEntries(Object.entries(JSON.parse(readFileSync(join(here, 'episodes.json'), 'utf8'))).filter(([k]) => k[0] !== '_'));
// Swapping in the Thai clips changes the length, so later cues move with them.
for (const ep of Object.values(all)) {
  const moved = (t) => ep.native.reduce((s, c) => (t >= c.to ? s + c.length - (c.to - c.from) : s), t);
  ep.cut = ep.close; ep.shift = moved(1e6) - 1e6;
  ep.beats.forEach((b) => { b.cue = moved(b.cue); }); ep.close = moved(ep.close);
}
// Her take in pieces, the clips between them, and GAP before the sign-off.
const audio = (name, ep) => {
  const same = 'aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono'; const parts = []; let from = 0;
  const hers = (a, b) => parts.push(`[1:a]atrim=${a}${b ? `:${b}` : ''},asetpts=PTS-STARTPTS,${same},afade=t=in:d=0.01`);
  ep.native.forEach((c, i) => { hers(from, c.from); parts.push(`[${i + 2}:a]${same}`); from = c.to; });
  hers(from, ep.cut); parts.push(`anullsrc=r=44100:cl=mono:d=${GAP},${same}`); hers(ep.cut);
  return { inputs: ['-i', join(here, 'voice', `${name}.mp3`), ...ep.native.flatMap((c) => ['-i', join(here, 'voice/thai', `${c.clip}.mp3`)])],
    filter: `${parts.map((p, i) => `${p}[s${i}]`).join(';')};${parts.map((_, i) => `[s${i}]`).join('')}concat=n=${parts.length}:v=0:a=1,apad[a]` };
};
const length = (name) => all[name].shift + JSON.parse(readFileSync(join(here, 'voice', `${name}.json`), 'utf8')).duration + GAP + TAIL;
const font = (f) => `data:font/woff2;base64,${readFileSync(join(root, 'frontend/public/fonts', f)).toString('base64')}`;
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Fraunces;font-weight:600;src:url(${font('fraunces-600-var.woff2')})}
@font-face{font-family:Plex;font-weight:600;src:url(${font('ibm-plex-sans-thai-600.woff2')})}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;font-family:Plex,Inter,sans-serif;font-weight:600}
#s{position:relative;width:1080px;height:1920px;overflow:hidden}svg.art{position:absolute;inset:0}
.k{position:absolute;left:80px;top:170px;font-size:36px;letter-spacing:.02em}
.h{position:absolute;left:80px;top:245px;width:860px;font:600 78px/1.14 Fraunces,Plex;text-wrap:balance}
.url{position:absolute;left:80px;top:1555px;font-size:34px;opacity:.75}
.thai{position:absolute;left:80px;top:225px;width:880px}.thai p:first-child{font-size:40px;opacity:.85}
.thai b{display:block;font-size:140px;line-height:1.42;white-space:nowrap;transform-origin:left}.thai i{font-style:normal;font-size:54px;line-height:1.2}.thai span{display:block;font-size:42px;margin-top:4px}
.end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 110px 260px;text-align:center;color:#FAFAF7;background:#0F1B2D}
.end h1{font:600 88px/1.15 Fraunces,Plex;margin:56px 0 36px}.end p{font-size:50px;opacity:.9}.end u{text-decoration:none;color:#FF9E00;font-size:54px;margin-top:34px}
</style><div id="s"></div><script>${readFileSync(join(here, 'scenes.js'), 'utf8')}
const MARK=${JSON.stringify(markSvg({ size: 230 }))}, TRIAL=${TRIAL.minutes}, GAP=${GAP};
window.draw=(ep,T)=>{const cues=[...ep.beats.map(x=>x.cue),ep.close+GAP];let b=0;while(b<cues.length-1&&T>=cues[b+1])b++;const t=T-cues[b];
 const el=document.getElementById('s');const inn=(d,x=0)=>{const k=1-(1-Math.min(1,Math.max(0,(t-d)/.4)))**3;return 'opacity:'+k+';transform:translateY('+(1-k)*34+'px)'};
 if(b>=ep.beats.length){el.innerHTML='<div class="end"><div style="'+inn(0)+'">'+MARK+'</div><h1 style="'+inn(.1)+'">Say it out loud with LEXIS</h1><p style="'+inn(.35)+'">Practise Thai free for '+TRIAL+' minutes.<br>No card needed.</p><u style="'+inn(.6)+'">learnwithlexis.com</u></div>';return}
 const beat=ep.beats[b],fg=ep.dark?'#0F1B2D':'#FAFAF7',hi=ep.dark?'#B3261E':ep.bg==='#E2483D'?'#FFE9A8':'#FFB636';
 const words=beat.thai?'<div class="thai"><p style="'+inn(0)+'">Now you say it:</p><b style="'+inn(.12)+'">'+beat.thai+'</b><i style="display:block;color:'+hi+';'+inn(.4)+'">'+beat.roman+'</i><span style="'+inn(.6)+'">'+beat.en+'</span></div>'
  :'<div class="h" style="'+inn(0)+'">'+beat.text.replace(/\\*(.+?)\\*/g,'<span style="color:'+hi+'">$1</span>')+'</div>';
 el.style.background=ep.bg;el.style.color=fg;
 el.innerHTML='<svg class="art" width="1080" height="1920" viewBox="0 0 1080 1920">'+SCENES[ep.scene](b,t,T)+'</svg><div class="k" style="color:'+hi+'">ONLY IN THAILAND</div>'+words+'<div class="url">learnwithlexis.com</div>';
 const th=el.querySelector('.thai b');if(th&&th.scrollWidth>860)th.style.fontSize=140*860/th.scrollWidth+'px'};
</script>`;
const browser = await chromium.launch();
const open = async () => { const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => { throw e; }); await p.setContent(html); await p.evaluate(() => Promise.all([document.fonts.load('600 40px Fraunces'), document.fonts.load('600 40px Plex', 'กa')])); return p; };
const args = process.argv.slice(2);

if (args[0] === '--sheet') {
  const p = await open(); const shots = [];
  const measure = [];
  for (const [name, ep] of Object.entries(all)) {
    const ends = [...ep.beats.slice(1).map((x) => x.cue), ep.close + GAP, length(name)];
    for (const [i, beat] of [...ep.beats, {}].entries()) {
      await p.evaluate(([e, T]) => window.draw(e, T), [ep, ends[i] - 0.15]);
      const low = await p.evaluate(() => { const e = document.querySelector('.h,.thai'); return e ? Math.round(e.getBoundingClientRect().bottom) : 0; });
      if (low > 660) measure.push(`${name} beat ${i}: words end at y=${low}, over the drawing`);
      if (beat.text || beat.thai || name[0] === '1') shots.push((await p.screenshot({ type: 'jpeg', quality: 80 })).toString('base64'));
    }
  }
  await p.setViewportSize({ width: 1960, height: 10 });
  await p.setContent(`<body style="margin:0;background:#888;display:flex;flex-wrap:wrap;gap:8px;width:1960px">${shots.map((s) => `<img width="238" src="data:image/jpeg;base64,${s}">`).join('')}`);
  await p.screenshot({ path: args[1], fullPage: true }); console.log(measure.join('\n') || 'all words clear of the drawings');
} else {
  const names = args.length ? args : Object.keys(all);
  await Promise.all(names.map(async (name) => {
    const ep = all[name]; if (!ep) throw new Error(`no episode ${name}`);
    const p = await open(); const n = Math.round(length(name) * FPS);
    const sound = audio(name, ep); const ff = spawn(process.env.FFMPEG || 'ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', FPS, '-i', '-', ...sound.inputs, '-t', n / FPS,
      '-filter_complex', `[0:v]scale=out_range=tv,format=yuv420p[v];${sound.filter}`, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', join(here, `${name}.mp4`)].map(String), { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = 0; f < n; f++) {
      await p.evaluate(([e, T]) => window.draw(e, T), [ep, f / FPS]);
      if (!ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 93 }))) await once(ff.stdin, 'drain');
    }
    ff.stdin.end(); const [code] = await once(ff, 'close'); await p.close();
    if (code) throw new Error(`${name}: ffmpeg exit ${code}`);
    console.log(`${name}.mp4  ${(n / FPS).toFixed(1)}s`);
  }));
}
await browser.close();
