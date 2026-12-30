// Pictures for "Only in Thailand", drawn in code: one function per episode,
// returning SVG for beat `b` at `t` seconds into it (`T` = seconds overall).
// Pure functions of time, so build.mjs can render any frame on its own.
// Drawn, not photographed or generated: nobody can mistake a cartoon for a
// picture of a real temple, and there is no licence to track.
const C = { ink: '#0F1B2D', navy: '#16263D', teal: '#0D9488', mint: '#5EEAD4', cream: '#FAF3E3', amber: '#FF9E00', red: '#E2483D', gold: '#F4B740', leaf: '#3F8F5B', brown: '#7A4A2B', tan: '#E8B98A' };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const out = (x) => 1 - (1 - clamp(x)) ** 3;
const pop = (x) => { const k = clamp(x); return k === 0 ? 0 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; };
const mix = (a, b, k) => a + (b - a) * k;
const g = (x, y, s, r, inner, o = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${Math.max(s, 0.0001)})" opacity="${o}">${inner}</g>`;
const rect = (x, y, w, h, f, r = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${extra}/>`;
const circ = (x, y, r, f, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
const path = (d, f, extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;
const txt = (x, y, size, f, s, font = 'Fraunces', extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" font-family="${font}" font-weight="600" text-anchor="middle" ${extra}>${s}</text>`;
// The Plex file holds Thai only; Inter is the site's own Latin sans.
const PLEX = 'Plex, Inter, sans-serif';

// ---------- shared props
const sodaBottle = (level, straw = true) => {
  const top = mix(150, -60, level);
  return (straw ? path('M18 -160 L44 -290 L86 -304', 'none', `stroke="${C.cream}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"`) : '') +
    `<clipPath id="sb"><path d="M-22 -200 H22 V-120 C22 -80 62 -70 62 -20 V130 Q62 152 40 152 H-40 Q-62 152 -62 130 V-20 C-62 -70 -22 -80 -22 -120 Z"/></clipPath>` +
    `<g clip-path="url(#sb)">${rect(-80, -220, 160, 400, 'rgba(255,255,255,.28)')}${rect(-80, top, 160, 260, C.red)}${rect(-44, -60, 14, 190, 'rgba(255,255,255,.35)', 7)}</g>` +
    path('M-22 -200 H22 V-120 C22 -80 62 -70 62 -20 V130 Q62 152 40 152 H-40 Q-62 152 -62 130 V-20 C-62 -70 -22 -80 -22 -120 Z', 'none', `stroke="${C.cream}" stroke-width="6" opacity=".8"`);
};
const spiritHouse = (glow) => {
  const roof = (y, w, h) => path(`M${-w} ${y} Q${-w * 0.42} ${y - h * 0.35} 0 ${y - h} Q${w * 0.42} ${y - h * 0.35} ${w} ${y} L${w * 0.8} ${y + 14} H${-w * 0.8} Z`, C.red) +
    path(`M${-w} ${y} Q${-w * 0.42} ${y - h * 0.35} 0 ${y - h} Q${w * 0.42} ${y - h * 0.35} ${w} ${y}`, 'none', `stroke="${C.gold}" stroke-width="12" stroke-linecap="round"`) +
    path(`M${-w} ${y} q-20 -10 -16 -40 M${w} ${y} q20 -10 16 -40`, 'none', `stroke="${C.gold}" stroke-width="10" stroke-linecap="round"`);
  return rect(-26, 130, 52, 330, C.cream, 6) + rect(-70, 440, 140, 34, C.cream, 8) + rect(-190, 100, 380, 40, C.gold, 10) +
    rect(-120, -50, 240, 152, C.cream) + rect(-120, -50, 24, 152, C.gold) + rect(96, -50, 24, 152, C.gold) +
    path('M-52 102 V10 Q0 -44 52 10 V102 Z', glow ? C.amber : C.navy) + (glow ? circ(0, 50, 150, C.amber, `opacity="${0.16 * glow}"`) : '') +
    roof(-46, 200, 130) + roof(-128, 130, 120) + path('M-7 -240 L0 -330 L7 -240 Z', C.gold);
};
const monkey = (chew, look = 0) => circ(-92, -8, 34, C.brown) + circ(92, -8, 34, C.brown) + circ(-92, -8, 18, C.tan) + circ(92, -8, 18, C.tan) +
  circ(0, 0, 92, C.brown) + path('M-64 -8 Q-60 -58 -22 -50 Q0 -34 22 -50 Q60 -58 64 -8 Q74 66 0 72 Q-74 66 -64 -8 Z', C.tan) +
  circ(-28 + look, -14, 11, C.ink) + circ(28 + look, -14, 11, C.ink) + circ(-25 + look, -18, 4, '#fff') + circ(31 + look, -18, 4, '#fff') +
  `<ellipse cx="0" cy="34" rx="${20 + chew * 6}" ry="${6 + chew * 13}" fill="${C.ink}"/>` + path('M-9 8 h18 l-9 9 z', C.brown);
const banana = path('M-50 -20 Q-10 50 60 10 Q66 0 56 -4 Q0 16 -36 -34 Q-52 -36 -50 -20 Z', C.gold);
const melon = path('M-60 0 A60 60 0 0 0 60 0 Z', C.leaf) + path('M-50 0 A50 50 0 0 0 50 0 Z', C.red) + [-24, 0, 24].map((x) => circ(x, 18, 4, C.ink)).join('');
const pine = `<ellipse cx="0" cy="10" rx="40" ry="56" fill="${C.amber}"/>` + path('M0 -40 L-34 -100 L-6 -66 L0 -118 L8 -66 L34 -100 Z', C.leaf) + path('M-32 -10 L30 40 M-34 30 L20 66 M32 -10 L-30 40 M34 30 L-20 66', 'none', `stroke="${C.brown}" stroke-width="4" opacity=".5"`);
const orange = circ(0, 0, 34, C.amber) + path('M0 -34 q14 -20 30 -14 q-6 18 -30 14 z', C.leaf);

// ---------- one per episode. Drawing area: roughly y 720-1500, centre x 520.
const SCENES = {
  year(b, t) {
    if (b === 2 || b === 3) {
      const names = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      return names.map((n, i) => {
        // The Thai year ran April to March, so the lost months were its LAST three.
        const at = (i + 9) % 12; const col = at % 3; const row = Math.floor(at / 3); const lost = i < 3;
        const drop = b === 3 && lost ? clamp((t - 0.7 - i * 0.28) / 0.9) : 0; const wob = b === 2 && lost ? Math.sin(t * 14 + i) * 2.5 * clamp(t - 1.6) : 0;
        const s = b === 2 ? pop((t - at * 0.07) / 0.35) : 1;
        return g(270 + col * 260, 800 + row * 195 + drop * drop * 1300, s, wob + drop * (i - 1) * 40 + drop * 25,
          rect(-115, -82, 230, 164, lost ? C.amber : C.cream, 18) + rect(-115, -82, 230, 42, lost ? C.red : C.teal, 18) + rect(-115, -58, 230, 18, lost ? C.red : C.teal) + txt(0, 45, 66, C.ink, n, PLEX));
      }).join('');
    }
    const k = b === 0 ? out((t - 0.7) / 1.5) : 1; const y = Math.round(mix(2027, 2570, k)); const lift = b === 1 ? pop(t / 0.5) : 1;
    return g(520, 1080, 1, Math.sin(t * 1.4) * 1.2, rect(-370, -270, 740, 600, 'rgba(0,0,0,.18)', 40, 'transform="translate(14 20)"') + rect(-370, -270, 740, 600, C.cream, 40) + rect(-370, -270, 740, 150, C.red, 40) + rect(-370, -180, 740, 60, C.red) +
      [-220, 220].map((x) => rect(x - 16, -320, 32, 110, C.gold, 16)).join('') + txt(0, 150, 270, C.ink, y)) +
      (b === 1 ? g(520, 1462, lift, 0, rect(-230, -58, 460, 116, C.amber, 58) + txt(0, 24, 66, C.ink, '+ 543 years', PLEX)) : '');
  },
  laugh(b, t, T) {
    const bubble = (x, y, w, s, mine, at, size = 78) => g(mine ? x + w : x, y, pop((t - at) / 0.35), 0, rect(mine ? -w : 0, -66, w, 132, mine ? C.teal : C.cream, 44) + txt(mine ? -w / 2 : w / 2, 27, size, mine ? '#fff' : C.ink, s, PLEX));
    const shake = b === 2 ? Math.sin(t * 26) * 7 * clamp(2.4 - t) : 0;
    const chat = b === 0 ? bubble(230, 900, 470, 'I fell off my bike', true, 0.2, 48) + bubble(230, 1090, 330, '555', false, 1.2, 100)
      : b === 1 ? ['5', '5', '5'].map((n, i) => g(330 + i * 190, 920, pop((t - 0.2 - i * 0.25) / 0.35), 0, circ(0, 0, 84, C.cream) + txt(0, 36, 104, C.ink, n))).join('') +
          ['ha', 'ha', 'ha'].map((n, i) => g(330 + i * 190, 1170, pop((t - 1.3 - i * 0.28) / 0.35), Math.sin(T * 6 + i) * 6, circ(0, 0, 84, C.amber) + txt(0, 28, 84, C.ink, n))).join('')
      : b === 2 ? bubble(230, 880, 300, '555', false, 0.1, 84) + bubble(230, 1050, 430, '55555', false, 0.9, 84) + bubble(230, 1230, 580, '5555555555', false, 1.7, 84)
      : ['5', '5', '5'].map((n, i) => g(330 + i * 190, 1060 + Math.sin(T * 7 + i) * 26, 1, Math.sin(T * 6 + i) * 9, circ(0, 0, 90, C.amber) + txt(0, 40, 116, C.ink, n))).join('');
    return g(shake, 0, 1, 0, rect(180, 740, 680, 760, C.ink, 70) + rect(198, 758, 644, 724, C.navy, 56) + rect(430, 776, 180, 26, C.ink, 13) + chat);
  },
  soda(b, t, T) {
    const steam = [0, 1, 2].map((i) => { const k = (T * 0.4 + i / 3) % 1; return path(`M${318 + i * 12} ${1180 - k * 260} q${20 * Math.sin(T * 2 + i)} -40 0 -80`, 'none', `stroke="${C.cream}" stroke-width="7" stroke-linecap="round" opacity="${0.5 * (1 - k)}"`); }).join('');
    const level = b === 0 ? mix(1, 0.25, out((t - 0.9) / 2.4)) : b === 3 ? 0.9 : 1;
    const house = (x, y, s, glow) => g(x, y, s, 0, spiritHouse(glow));
    if (b === 1) return [[190, 1140, 0.62, 0], [520, 1080, 0.95, 0.35], [860, 1140, 0.62, 0.7]].map(([x, y, s, at]) => g(x, y, s * pop((t - at) / 0.45), 0, spiritHouse(0.6 + 0.4 * Math.sin(T * 3)))).join('');
    if (b === 2) return house(520, 1010, 0.8, 0.8) + [-300, -110, 110, 300].map((x, i) => g(520 + x, 1420, 0.72 * pop((t - 0.3 - i * 0.3) / 0.4), 0, sodaBottle(1))).join('') +
      Array.from({ length: 13 }, (_, i) => circ(400 + i * 20, 1116 + Math.sin((i / 12) * Math.PI) * 34, 14, i % 2 ? C.amber : C.gold, `opacity="${clamp((t - 1.6) * 3 - i * 0.1)}"`)).join('');
    if (b === 3) return circ(520, 1120, 330 + Math.sin(T * 2) * 14, C.red, 'opacity=".18"') + g(520, 1180, 1.7, Math.sin(T * 1.5) * 3, sodaBottle(level)) + ['?', '?', '?'].map((q, i) => g([230, 830, 780][i], [960, 900, 1330][i] + Math.sin(T * 2 + i) * 16, pop((t - 0.3 - i * 0.3) / 0.4), [-14, 12, 8][i], txt(0, 0, 170, C.amber, q))).join('');
    return house(640, 1010, 1.05, 0.6 + 0.4 * Math.sin(T * 3)) + g(330, 1330, 1.1, 0, sodaBottle(level)) + steam;
  },
  name(b, t, T) {
    const full = 'Krung Thep Mahanakhon Amon Rattanakosin Mahinthara Ayuthaya Mahadilok Phop Noppharat Ratchathani Burirom Udomratchaniwet Mahasathan Amon Piman Awatan Sathit Sakkathattiya Witsanukam Prasit';
    const sky = (y) => [[60, 200, 210], [170, 310, 120], [280, 160, 260], [430, 420, 90], [520, 250, 190], [700, 340, 130], [820, 190, 230]].map(([x, h, w], i) => rect(x, y - h, w * 0.62, h, i % 2 ? '#0A5F59' : '#0B6E67', 6) + Array.from({ length: Math.floor(h / 46) }, (_, r) => rect(x + 16, y - h + 18 + r * 46, 22, 20, (i + r) % 3 ? 'rgba(255,255,255,.12)' : C.gold, 3) + rect(x + 52, y - h + 18 + r * 46, 22, 20, (i * r) % 4 ? 'rgba(255,255,255,.12)' : C.gold, 3)).join('')).join('');
    const sign = (label, size, w) => g(520, 1010, 1, Math.sin(T * 1.6) * 1.1, rect(-w / 2, -120, w, 240, C.leaf, 28) + rect(-w / 2 + 14, -106, w - 28, 212, 'none', 20, `stroke="${C.cream}" stroke-width="7"`) + txt(0, size * 0.33, size, C.cream, label, PLEX));
    if (b === 2 || b === 3) {
      const words = full.split(' '); let line = ''; const lines = [];
      for (const w of words) { if ((line + ' ' + w).trim().length > 21) { lines.push(line.trim()); line = w; } else line += ` ${w}`; } lines.push(line.trim());
      const shown = b === 3 ? 999 : Math.max(0, (t - 2.8) / 16.7) * full.length /* the name is read from 2.8s to 19.5s into this beat */; let n = 0;
      const body = lines.map((l, i) => { const cut = clamp(shown - n, 0, l.length); n += l.length + 1; return `<text x="110" y="${775 + i * 68}" font-size="54" font-family="${PLEX}" font-weight="600" fill="${i % 2 ? C.amber : C.cream}">${l.slice(0, Math.floor(cut))}</text>`; }).join('');
      return body;
    }
    if (b === 4) return sky(1500) + sign('กรุงเทพฯ', 130, 660);
    const flip = b === 1 ? clamp((t - 0.5) / 0.5) : 0; const sy = Math.abs(Math.cos(flip * Math.PI));
    return sky(1500) + `<g transform="translate(520 1010) scale(1 ${Math.max(sy, 0.02)}) translate(-520 -1010)">${flip > 0.5 ? sign('Krung Thep', 120, 760) : sign('Bangkok', 130, 660)}</g>` +
      (b === 0 ? g(520, 1010, pop((t - 1.3) / 0.35), -9, path('M-360 -110 L360 110 M-360 110 L360 -110', 'none', `stroke="${C.red}" stroke-width="30" stroke-linecap="round"`)) : '');
  },
  bottles(b, t, T) {
    const bottle = (col) => path('M-6 -34 h12 v14 q10 6 10 18 v32 q0 6 -6 6 h-20 q-6 0 -6 -6 v-32 q0 -12 10 -18 z', col) + rect(-9, 0, 5, 24, 'rgba(255,255,255,.35)', 2);
    const rows = []; // bottom to top, a stepped temple outline
    const widths = [15, 15, 15, 13, 13, 13, 13, 9, 7, 5, 3, 2, 1];
    widths.forEach((w, r) => { for (let i = 0; i < w; i++) rows.push([520 + (i - (w - 1) / 2) * 42, 1460 - r * 56, r, i, w]); });
    const total = rows.length; const shown = b === 0 ? out(t / 2.6) * total : total;
    const temple = rows.map(([x, y, r, i, w], n) => {
      if (n > shown) return ''; const door = r < 4 && Math.abs(i - (w - 1) / 2) < 1.6; if (door) return '';
      const col = (i + r) % 4 === 0 ? C.brown : (i * r) % 5 === 1 ? '#5DBE7E' : C.leaf; const fall = b === 0 ? clamp(1 - (shown - n) / 8) : 0;
      return g(x, y - fall * 160, 1.12, 0, bottle(col), 1 - fall * 0.7) + ((i * 7 + r * 13) % 11 === 0 ? circ(x + 4, y - 8, 5 * clamp(Math.sin(T * 3 + i + r)), '#fff') : '');
    }).join('') + path('M455 1490 V1310 Q520 1240 585 1310 V1490 Z', C.amber, 'opacity=".9"') + rect(130, 1486, 780, 22, C.gold, 8);
    if (b === 1) return [0, 1, 2, 3, 4, 5].map((i) => { const k = clamp((t - i * 0.42) / 0.9); return g(mix(-80, 330 + (i % 3) * 190, out(k)), 960 + Math.floor(i / 3) * 330, 4, mix(-200, 0, out(k)), bottle(i % 3 === 1 ? C.brown : C.leaf)); }).join('');
    if (b === 2) return Array.from({ length: 130 }, (_, i) => { // a flower mosaic of bottle caps
      const a = i * 2.39996; const r = 28 * Math.sqrt(i); const petal = Math.cos(a * 6) > 0.1; return g(520 + Math.cos(a) * r, 1100 + Math.sin(a) * r, pop((t - i * 0.012) / 0.3), i * 20, circ(0, 0, 21, r < 80 ? C.amber : petal ? C.red : C.mint) + circ(0, 0, 14, 'rgba(255,255,255,.22)')); }).join('');
    return temple;
  },
  nicknames(b, t, T) {
    const icons = {
      Golf: circ(0, -20, 62, '#fff') + [[-22, -40], [10, -46], [-6, -14], [24, -16], [-30, -6]].map(([x, y]) => circ(x, y, 7, '#CBD5E1')).join('') + path('M-12 46 h24 l-12 40 z', C.amber),
      Bank: path('M-80 -30 L0 -84 L80 -30 Z', C.gold) + [-54, -18, 18, 54].map((x) => rect(x - 9, -22, 18, 76, C.cream)).join('') + rect(-84, 56, 168, 20, C.gold),
      Pizza: path('M-72 -54 Q0 -92 72 -54 L0 84 Z', C.gold) + path('M-72 -54 Q0 -92 72 -54', 'none', `stroke="${C.brown}" stroke-width="20" stroke-linecap="round"`) + circ(-18, -26, 15, C.red) + circ(24, -22, 13, C.red) + circ(2, 24, 13, C.red),
      Shampoo: rect(-44, -40, 88, 122, C.teal, 18) + rect(-16, -70, 32, 32, C.cream, 6) + rect(-34, -86, 56, 18, C.cream, 9) + circ(52, -56, 14, C.mint) + circ(74, -84, 9, C.mint),
    };
    const card = (n, x, y, at, tilt) => g(x, y + (b === 1 ? Math.sin(T * 2 + at * 5) * 8 : 0), pop((t - at) / 0.4), tilt, rect(-190, -190, 380, 360, 'rgba(0,0,0,.16)', 34, 'transform="translate(10 14)"') + rect(-190, -190, 380, 360, C.ink, 34) + `<g transform="translate(0 -44)">${icons[n]}</g>` + txt(0, 134, 62, C.cream, n, PLEX));
    if (b === 2) { const long = 'Phitchayapha Rattanawongsakul'; const k = clamp((t - 1.4) / 0.5);
      return g(520, 960, 1, 0, rect(-400, -110, 800, 220, C.cream, 30) + txt(0, -30, 36, C.teal, 'ON THE ID CARD', PLEX) + txt(0, 48, 45, C.ink, long, PLEX)) + g(520, 1290, pop(k), -3, rect(-300, -140, 600, 280, C.ink, 40) + txt(0, -58, 36, C.gold, 'TO EVERYONE ELSE', PLEX) + txt(0, 74, 130, C.cream, 'Golf')); }
    const at = b === 0 ? [0.1, 0.55, 1.0, 1.45] : [0, 0, 0, 0];
    return ['Golf', 'Bank', 'Pizza', 'Shampoo'].map((n, i) => card(n, i % 2 ? 730 : 310, i < 2 ? 920 : 1330, b === 0 ? at[i] : -1 - i, [-3, 3, 2, -3][i])).join('');
  },
  clock(b, t, T) {
    const face = (hour, labels, hi) => circ(0, 0, 350, 'rgba(0,0,0,.2)', 'transform="translate(12 18)"') + circ(0, 0, 350, C.cream) + circ(0, 0, 350, 'none', `stroke="${C.amber}" stroke-width="22"`) +
      labels.map((n, i) => { const a = ((i + 1) / 12) * Math.PI * 2 - Math.PI / 2; const on = hi.includes(i + 1); return (on ? circ(Math.cos(a) * 270, Math.sin(a) * 270, 46, C.teal) : '') + txt(Math.cos(a) * 270, Math.sin(a) * 270 + 22, 62, on ? '#fff' : C.ink, n, PLEX); }).join('') +
      `<g transform="rotate(${(hour / 12) * 360})">${rect(-11, -165, 22, 185, C.ink, 11)}</g><g transform="rotate(${(hour % 1) * 360})">${rect(-7, -215, 14, 235, C.red, 7)}</g>` + circ(0, 0, 20, C.ink);
    const std = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; const thai = [1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6]; const stars = Array.from({ length: 24 }, (_, i) => circ((i * 197) % 1080, 720 + ((i * 131) % 800), 3 + (i % 3), '#fff', `opacity="${0.25 + 0.35 * Math.abs(Math.sin(T * 1.5 + i))}"`)).join('');
    if (b === 0) return stars + g(520, 1110, 1, 0, face(mix(6, 7, out(t / 1.4)), std, t > 1.4 ? [7] : [])) + g(820, 1430, pop((t - 1.7) / 0.35), 8, circ(0, 0, 130, C.amber) + txt(0, 48, 150, C.ink, '1?'));
    if (b === 1) return stars + g(520, 1110, 1, 0, face(7, t > 0.9 ? thai : std, t > 0.9 ? [7, 8, 9, 10, 11, 12].filter((_, i) => t > 0.9 + i * 0.25) : []));
    if (b === 2) return stars + [['1:00', '2:00', 'pm', C.cream, 0.1], ['8:00', '8:00', 'pm', C.amber, 1.3]].map(([, big, s, f, at], i) => g(520, 930 + i * 360, pop((t - at) / 0.4), 0, rect(-330, -140, 660, 280, f, 40) + txt(-40, 58, 190, C.ink, big) + txt(240, 58, 74, C.ink, s, PLEX) + (i === 0 && t > 1 ? path('M-300 0 H300', 'none', `stroke="${C.red}" stroke-width="22" stroke-linecap="round" stroke-dasharray="600" stroke-dashoffset="${600 * (1 - out((t - 1) / 0.4))}"`) : ''))).join('');
    return stars + g(520, 1110, 1, 0, face(7, thai, [7]));
  },
  monkeys(b, t, T) {
    const chew = (i) => Math.abs(Math.sin(T * 9 + i * 2)); const table = rect(60, 1330, 920, 40, C.cream, 14) + rect(60, 1366, 920, 130, C.red) + Array.from({ length: 12 }, (_, i) => path(`M${60 + i * 77} 1496 q38 40 77 0 z`, i % 2 ? C.gold : C.red)).join('');
    const pile = [[520, 1290, orange], [450, 1290, orange], [590, 1290, orange], [485, 1232, orange], [555, 1232, orange], [520, 1172, orange], [300, 1296, melon], [740, 1296, melon], [190, 1260, pine], [860, 1260, pine], [390, 1300, banana], [660, 1300, banana]];
    const fruit = (at) => pile.map(([x, y, s], i) => { const k = clamp((t - at - i * 0.09) / 0.45); return g(x, y - (1 - out(k)) * 420, 1.08, (1 - k) * 90, s, clamp(k * 4)); }).join('');
    const ruins = [230, 520, 810].map((x, i) => path(`M${x - 92} 1330 V${1010 - (i === 1 ? 90 : 0)} Q${x - 84} ${880 - (i === 1 ? 90 : 0)} ${x} ${800 - (i === 1 ? 90 : 0)} Q${x + 84} ${880 - (i === 1 ? 90 : 0)} ${x + 92} ${1010 - (i === 1 ? 90 : 0)} V1330 Z`, '#0A5F59') + path(`M${x - 34} 1330 V1190 Q${x} 1140 ${x + 34} 1190 V1330 Z`, '#084B46')).join('');
    if (b === 1) { const n = Math.floor(t / 0.16); return ruins + Array.from({ length: Math.min(n, 14) }, (_, i) => g([170, 420, 660, 880, 290, 540, 780, 180, 410, 650, 890, 300, 540, 770][i], [1430, 1450, 1430, 1450, 1300, 1310, 1300, 1160, 1170, 1160, 1170, 1030, 1020, 1030][i], 0.86 * pop((t - i * 0.16) / 0.3), Math.sin(T * 3 + i) * 5, monkey(chew(i) * 0.4, Math.sin(T * 2 + i) * 7))).join(''); }
    if (b === 2) return g(520, 1010, 1, Math.sin(T * 2.2) * 2, circ(0, 0, 0, C.gold) + monkeyBig(T)) + table + fruit(-9);
    return ruins + [170, 400, 640, 870].map((x, i) => g(x, 1170 - (i % 2) * 40 + (1 - pop((t - 0.9 - i * 0.18) / 0.4)) * 200, 0.95 * pop((t - 0.9 - i * 0.18) / 0.4), Math.sin(T * 3 + i) * 5, monkey(chew(i), Math.sin(T + i) * 8))).join('') + table + fruit(b === 0 ? 0 : -9);
  },
};
const monkeyBig = (T) => g(0, 40, 2.6, 0, monkey(Math.abs(Math.sin(T * 8)), Math.sin(T * 1.3) * 8)) + g(150, 210, 1.6, -30 + Math.sin(T * 8) * 6, banana);
