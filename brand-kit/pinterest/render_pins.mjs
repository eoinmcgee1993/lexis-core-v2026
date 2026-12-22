// Renders LEXIS image pins (1000x1500, Pinterest's 2:3) from a spec file that
// build_pins.py writes. Not meant to be run on its own:
//   node brand-kit/pinterest/render_pins.mjs <specs.json>
//
// Same frame as the carousels (build_phrase_carousels.mjs): Playwright's
// Chromium from /opt/pw-browsers, HTML screenshotted, fonts inlined, the mark
// drawn by lexisMark.js. All copy arrives in the spec; nothing is typed here
// except template labels, so the words on a pin and in CAPTIONS.md come from
// the same object.
//
// Five templates, so a phrase or a list can go out twice as a genuinely new
// image (Pinterest favours fresh images over repins of the same one):
//   phrase       photo on top, the phrase on navy below
//   phrase-card  cream editorial card, the phrase in a navy block
//   list         navy cheat sheet;  list-cream: the same on cream
//   travel       cover photo + numbered list; travel-collage: 2x2 photo grid
//   place        full-bleed photo, one stop and one tip
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { markSvg } from '../../frontend/src/brand/lexisMark.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const W = 1000, H = 1500;
const C = { navy: '#050B14', amber: '#FFB23A', action: '#FF9E00', teal: '#14B8A6', cream: '#FAFAF7', ink: '#0B1220' };

const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(root, 'frontend/public/fonts', f)).toString('base64');
const FONTS = `
@font-face{font-family:Plex;font-weight:400;src:url(${font('ibm-plex-sans-thai-400.woff2')})}
@font-face{font-family:Plex;font-weight:600;src:url(${font('ibm-plex-sans-thai-600.woff2')})}
@font-face{font-family:Fraunces;font-weight:600;src:url(${font('fraunces-600-var.woff2')})}`;
// The Plex Thai subset has no Latin and the Fraunces subset has no tone-marked
// vowels, so romanization sits on a system sans that covers à â ǎ (see the
// note in build_phrase_carousels.mjs). Plex stays first so Thai gets Plex.
const TEXT = `Plex,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Liberation Sans',Arial,sans-serif`;
const DISPLAY = `Fraunces,Plex,Georgia,serif`;
const ROM = `'Liberation Sans',Arial,sans-serif`;
const MARK = markSvg({ variant: 'tile', size: 60 }).replace('<svg ', '<svg style="display:block" ');
const TONE_KEY = 'Tones: a mid · à low · â falling · á high · ǎ rising';
const img = (p) => `data:image/jpeg;base64,${fs.readFileSync(p).toString('base64')}`;
const th = (s) => String(s).replace(/([฀-๿][฀-๿ ๆ]*)/g, '<span lang="th">$1</span>');

const css = `${FONTS}
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;font-family:${TEXT};-webkit-font-smoothing:antialiased;display:flex;flex-direction:column}
.navy{background:${C.navy};color:#fff}
.cream{background:${C.cream};color:${C.ink}}
.fit{white-space:nowrap}
.bal{text-wrap:balance}
.brand{display:flex;align-items:center;gap:16px}
.wm{font-family:Fraunces;font-weight:600;font-size:36px;letter-spacing:-.02em}
/* Over a bright photo (the White Temple) the white wordmark vanished. */
.top .wm,.pt .wm{color:#fff;text-shadow:0 2px 14px rgba(5,11,20,.85),0 0 3px rgba(5,11,20,.6)}
footer{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:0 64px 56px}
.url{font-weight:600;font-size:30px;color:${C.amber}}
.cream .url{color:#B45309}
.k{font-weight:600;font-size:28px;letter-spacing:.08em;text-transform:uppercase;color:${C.amber}}
.cream .k{color:#B45309}
.key{font-family:${ROM};font-size:21px;opacity:.6}
.thai{font-weight:600;line-height:1.3}
.rom{font-family:${ROM};color:${C.teal}}
.note{font-size:30px;line-height:1.5;padding-left:24px;border-left:4px solid ${C.teal};opacity:.88}
h1{font-family:${DISPLAY};font-weight:600;letter-spacing:-.01em;line-height:1.08}
.save{display:inline-block;background:${C.action};color:${C.navy};font-weight:700;font-size:26px;padding:12px 22px;border-radius:12px}
/* phrase */
.ph{height:700px;background-size:cover;background-position:center;position:relative;flex:none}
.ph::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,11,20,.55) 0%,rgba(5,11,20,0) 30%,rgba(5,11,20,0) 62%,${C.navy} 100%)}
.ph .top{position:absolute;z-index:1;top:48px;left:64px;right:64px;display:flex;justify-content:space-between;align-items:center}
.body{flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 64px 28px;gap:18px}
/* phrase-card */
.pc{flex:1;display:flex;flex-direction:column;padding:64px 64px 36px;gap:40px}
.pc .mid{margin:auto 0;display:flex;flex-direction:column;gap:44px}
.pc h1{font-size:108px}
.pc .note{font-size:34px}
.pc .mean{font-size:50px}
.pc h1 em{font-style:normal;color:#B45309}
.block{background:${C.navy};color:#fff;border-radius:28px;padding:48px 52px;display:flex;flex-direction:column;gap:14px}
.mean{font-family:${DISPLAY};font-weight:600;font-size:44px;line-height:1.2}
/* list */
.ls{flex:1;display:flex;flex-direction:column;padding:64px 64px 30px}
.ls h1{font-size:76px;margin:22px 0 14px}
.ls .sub{font-size:30px;line-height:1.45;opacity:.8;margin-bottom:26px}
.row{padding:20px 0;border-top:2px solid rgba(255,255,255,.12);display:grid;grid-template-columns:1fr auto;column-gap:24px;align-items:baseline}
.cream .row{border-color:rgba(11,18,32,.12)}
.row{padding:20px 0}
.row .thai{font-size:56px;grid-column:1/3}
.row .rom{font-size:30px}
.row .en{font-size:30px;text-align:right;opacity:.85}
.ls h1{font-size:78px}
.dense .ls h1{font-size:68px;margin-top:30px!important}
.dense .ls .sub{margin-bottom:14px}
.dense .row{padding:10px 0}
.dense .row .thai{font-size:38px}
.dense .row .rom,.dense .row .en{font-size:24px}
/* travel */
.cov{height:520px;background-size:cover;background-position:center;flex:none;position:relative}
.cov::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,11,20,.45),rgba(5,11,20,0) 35%,rgba(5,11,20,0) 70%,${C.navy})}
.cov .top{position:absolute;z-index:1;top:44px;left:64px;right:64px;display:flex;justify-content:space-between;align-items:center}
.grid{height:600px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:6px;flex:none;position:relative}
.grid div{background-size:cover;background-position:center}
.grid .top{position:absolute;top:40px;left:56px;right:56px;display:flex;justify-content:space-between;align-items:center}
.tv{flex:1;display:flex;flex-direction:column;padding:8px 64px 24px}
.tv{justify-content:center}
.tv h1{font-size:76px;margin:12px 0 26px}
.it{display:flex;gap:24px;align-items:baseline;padding:11px 0}
.it b{font-family:${DISPLAY};font-weight:600;color:${C.amber};font-size:44px;min-width:52px}
.it .t{font-weight:600;font-size:38px;line-height:1.25}
.it .n{font-size:27px;line-height:1.4;opacity:.78;margin-top:6px}
.many .it{padding:6px 0}
.many .cov{height:470px}
.five .cov{height:430px}
.five .grid{height:480px}
.five .it{padding:7px 0}
.many .grid{height:520px}
.many .it b{font-size:34px}
.many .it .t{font-size:32px}
/* place */
.pl{position:absolute;inset:0;background-size:cover;background-position:center}
.pl::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,11,20,.6) 0%,rgba(5,11,20,0) 22%,rgba(5,11,20,0) 45%,rgba(5,11,20,.92) 78%,${C.navy} 100%)}
.pt{position:absolute;z-index:1;top:52px;left:64px;right:64px;display:flex;justify-content:space-between;align-items:center}
.pb{position:absolute;z-index:1;left:64px;right:64px;bottom:150px;display:flex;flex-direction:column;gap:20px;color:#fff}
.pb h1{font-size:92px}
.pb .tip{font-size:36px;line-height:1.45;opacity:.9}
.pf{position:absolute;z-index:1;left:0;right:0;bottom:0}
`;

const brand = `<div class="brand">${MARK}<span class="wm">LEXIS</span></div>`;
const foot = (extra = '') => `<footer>${extra || brand}<span class="url">learnwithlexis.com</span></footer>`;
const doc = (cls, inner) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${css}</style></head><body class="${cls}">${inner}</body></html>`;

const T = {
  phrase: (s) => doc('navy', `
    <div class="ph" style="background-image:url(${img(s.photo)})"><div class="top">${brand}<span class="save">Save for your trip</span></div></div>
    <div class="body">
      <div class="k">How to say “${s.say}” in Thai</div>
      <div class="thai fit" lang="th" style="font-size:108px">${s.th}</div>
      <div class="rom fit" style="font-size:46px">${s.rom}</div>
      <div class="mean">${th(s.en)}</div>
      ${s.note ? `<div class="note bal">${th(s.note)}</div>` : ''}
    </div>
    ${foot(`<span class="key">${TONE_KEY}</span>`)}`),
  'phrase-card': (s) => doc('cream', `
    <div class="pc">
      ${brand}
      <div class="mid">
      <div class="k">Survival Thai</div>
      <h1 class="bal">How to say <em>“${s.say}”</em> in Thai</h1>
      <div class="block">
        <div class="thai fit" lang="th" style="font-size:116px">${s.th}</div>
        <div class="rom fit" style="font-size:50px">${s.rom}</div>
        <div class="mean">${th(s.en)}</div>
      </div>
      ${s.note ? `<div class="note bal" style="border-color:${C.teal}">${th(s.note)}</div>` : ''}
      </div>
      <div class="key">${TONE_KEY}</div>
    </div>
    ${foot()}`),
  list: (s, cream = false) => doc(`${cream ? 'cream' : 'navy'}${s.items.length > 5 ? ' dense' : ''}`, `
    <div class="ls">
      ${brand}
      <h1 class="bal" style="margin-top:44px">${s.title}</h1>
      <div class="sub bal">${th(s.sub)}</div>
      ${s.items.map((it) => `<div class="row"><div class="thai fit" lang="th">${it.th}</div><div class="rom">${it.rom}</div><div class="en">${th(it.en)}</div></div>`).join('')}
      <div class="key" style="margin-top:auto;padding-top:18px">${TONE_KEY}</div>
    </div>
    ${foot('<span class="save">Save this for your trip</span>')}`),
  travel: (s, collage = false) => doc(`navy${s.items.length > 5 ? ' many' : s.items.length === 5 ? ' five' : ''}`, `
    ${collage
      ? `<div class="grid">${s.grid.map((p) => `<div style="background-image:url(${img(p)})"></div>`).join('')}<div class="top">${brand}<span class="save">Save for your trip</span></div></div>`
      : `<div class="cov" style="background-image:url(${img(s.photo)})"><div class="top">${brand}<span class="save">Save for your trip</span></div></div>`}
    <div class="tv">
      <div class="k">${s.kicker}</div>
      <h1 class="bal">${s.title}</h1>
      ${s.items.map((it, i) => `<div class="it"><b>${i + 1}</b><div><div class="t">${th(it.t)}</div>${s.items.length <= 5 && it.n ? `<div class="n">${th(it.n)}</div>` : ''}</div></div>`).join('')}
    </div>
    ${foot()}`),
  place: (s) => doc('navy', `
    <div class="pl" style="background-image:url(${img(s.photo)})"></div>
    <div class="pt">${brand}<span class="save">Save for your trip</span></div>
    <div class="pb"><div class="k">${s.kicker}</div><h1 class="bal">${s.title}</h1><div class="tip bal">${th(s.note)}</div></div>
    <div class="pf">${foot('<span></span>')}</div>`),
};

const specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const { chromium } = createRequire(path.join(root, 'frontend/package.json'))('playwright-core');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const pg = await b.newPage({ viewport: { width: W, height: H } });
for (const s of specs) {
  const html = s.tpl === 'list-cream' ? T.list(s, true) : s.tpl === 'travel-collage' ? T.travel(s, true) : T[s.tpl](s);
  await pg.setContent(html, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  // A Thai phrase must not wrap (a break mid-phrase reads as two phrases), so
  // .fit lines shrink to their box instead, the carousels' rule.
  await pg.evaluate(() => {
    for (const el of document.querySelectorAll('.fit')) {
      let px = parseFloat(getComputedStyle(el).fontSize);
      while (el.scrollWidth > el.clientWidth && px > 24) el.style.fontSize = `${(px -= 2)}px`;
    }
  });
  const problems = await pg.evaluate(([w, h]) => {
    const out = [];
    if (document.body.scrollHeight > h || document.body.scrollWidth > w) out.push('page');
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el);
      if (cs.display !== 'inline' && el.scrollWidth > el.clientWidth + 1 && cs.overflow === 'visible') out.push(el.className || el.tagName);
      const r = el.getBoundingClientRect();
      if (r.height && (r.bottom > h + 1 || r.right > w + 1)) out.push(`${el.className || el.tagName}@edge`);
    }
    return [...new Set(out)];
  }, [W, H]);
  if (problems.length) throw new Error(`${s.id} overflows: ${problems.join(', ')}`);
  fs.mkdirSync(path.dirname(s.out), { recursive: true });
  await pg.screenshot({ path: s.out, type: 'jpeg', quality: 86 });
}
await b.close();
console.log(`rendered ${specs.length} image pins`);
