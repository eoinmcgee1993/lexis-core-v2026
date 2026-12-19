// frontend/src/brand/lexisMark.js
//
// THE LEXIS mark, as data. Current mark: "L + ล" (19 Dec 2026, section at
// the bottom of this comment). Before it, from 23 Sep 2026: direction B, "L,
// speaking" — a geometric L with two sound waves leaving it. The owner
// chose it from four rendered directions (tile icon, home-screen and
// favicon sizes, light and dark lockups); the case for it was that it is
// the only one ownable as a mark (a five-bar waveform is the stock "audio"
// glyph of every voice and podcast app, a speech bubble is every chat app),
// that it holds its silhouette at 32px and below, and that navy + amber is
// the most distinctive pair on an app grid.
//
// It replaces the five-bar waveform (LexisMark.jsx history below the fold
// of that file). The waveform's reason for existing — "the product is a
// live voice conversation, and this is the one form that says so" — is
// kept, not dropped: the waves ARE the voice, the letter is whose voice.
//
// WHY THIS IS A PLAIN MODULE
//
// The old mark's coordinates lived in four places: LexisMark.jsx,
// public/favicon.svg, and restated or regex-scraped inside three brand-kit
// generators. Every one of those files carried a comment worrying about the
// copies drifting apart. This file ends that: it has no JSX and no React,
// so the component AND the Node scripts in scripts/images/ import the same
// numbers, and public/favicon.svg is written from here by
// generate_app_icons.mjs rather than kept by hand. Same principle as
// content/facts.js.
//
// GEOMETRY (viewBox 0 0 100 100)
//
// The 23 Sep version drew the L as a 12-unit round-capped stroke with two
// 7.5-unit amber arcs on a navy tile, optically centred at (50.3, 50).
// Superseded on 27 Sep; the current numbers and why are below.
//
// 27 SEP 2026: SAME IDEA, HEAVIER AND WARMER
//
// The owner called the 23 Sep mark "weak" and the site "bleak". Direction
// B's idea is kept (the L is whose voice it is, the waves are the voice);
// what changed is weight and colour. Four heavier versions were rendered
// against the old mark at 160, 64, 40, 32 and 16px and on light and dark
// grounds; this one ("concept B" in that sheet) was picked because it is
// the only one that is still unmistakable at 16px and the only one that
// does not disappear on the dark surfaces the Digital Renaissance material
// uses. The concept that put the L inside a speech bubble was rejected for
// the same reason B was chosen in the first place: a bubble is every chat
// app.
//
//   - Tile: amber gradient, top-left #FFB23A to bottom-right #FF6A1A. Amber
//     is already the site's "do something" colour (lexis-action), so the
//     mark and the primary buttons are now one colour family instead of
//     navy mark / amber button.
//   - L: a filled block, not a 12-unit stroke. At 32px the stroke L was a
//     2px line; the block is 5px. Corners softened with a 4-unit stroke of
//     the same colour rather than by redrawing the path, so the letter's
//     outer edge still sits on whole units.
//   - Waves: white, 9.5 wide (was 7.5 amber). The outer wave is at .85,
//     not .62: on amber a .62 white read as a smudge at small sizes.
//
// Ink spans x 19-80.5, y 18-82, centre (49.75, 50).
//
// 19 DEC 2026: L + ล, AND HER FACE BESIDE IT
//
// The owner said the amber tile "doesn't really match the whole vibe and
// theme" of the cream / ink / teal site. Four directions were rendered
// (Quiet L, Her face, Serif L, L + ล), each in the site header, on a phone
// home screen at 60px and as a 16px browser tab. The owner leaned to her
// face, asked about a Thai and English icon, then saw both side by side
// with a "mixed" icon (letters with her face as a badge) and chose BOTH,
// kept apart:
//
//   - The MARK is an English L beside a Thai ล (lo ling, the Thai L) on
//     an ink tile: cream L, bright teal ล. It says what LEXIS sells,
//     English and Thai, in two letters; nothing else on a Thai home
//     screen looks like it; and it stays legible at 16px. Ink, not
//     amber: amber stays the site's one "do something" colour.
//   - HER FACE goes wherever she is the one talking (the hero already,
//     and the install bar), never as the icon. At 16px a face is a smudge,
//     and a realistic face among a phone's contacts reads as a real
//     person, which LEXIS must never imply (CLAUDE.md).
//   - The mixed badge was rejected on sight: at 60px the face is a dot,
//     at 16px it vanishes and crowds the letters.
//
// The letters are outlines, not <text>: favicon.svg is a standalone file
// that can't load the site's fonts. They were cut from Fraunces 600
// (opsz 48) and IBM Plex Sans Thai 600 by
// scripts/images/extract_mark_glyphs.py; re-run that and paste if the
// letters move. Ink spans x 13.4-84.5, y 28-73.
//
// The L-and-waves mark above is retired, not lost: its numbers are in this
// file's git history (e.g. commit af84933).

export const MARK_COLORS = {
  tile: '#1E293B',   // lexis-ink
  latin: '#FAFAF7',  // lexis-canvas
  thai: '#2DD4BF',   // teal-400: teal-600 (#0D9488) is too dark on ink
  // No tile: the letters alone. On dark keeps the tile's pair; on light
  // the L goes ink and the ล the site's own teal-600.
  glyphOnDark: { latin: '#FAFAF7', thai: '#2DD4BF' },
  glyphOnLight: { latin: '#1E293B', thai: '#0D9488' }
};

export const MARK_GEOMETRY = {
  viewBox: '0 0 100 100',
  tileRadius: 24,
  latin: 'M31.3 29.8 29.3 30.2Q28.5 30.4 28.1 30.8Q27.8 31.2 27.8 31.9V67.2Q27.8 68.3 28.4 68.8Q29.1 69.3 30.4 69.3H35.8Q37.6 69.3 38.9 68.8Q40.2 68.2 41.3 66.9Q42.4 65.6 43.5 63.2L45.7 58.4Q46 57.8 46.5 57.5Q46.9 57.3 47.5 57.5Q48.2 57.6 48.5 58.1Q48.7 58.5 48.5 59.3L45.6 71.1Q45.3 72.2 44.9 72.7Q44.4 73.1 43.6 73.1Q43 73.1 42.4 72.9Q41.8 72.6 41 72.3Q40.3 72 39.1 72H15Q14.2 72 13.8 71.7Q13.4 71.3 13.4 70.8Q13.4 69.7 14.5 69.4L16.5 69Q17.3 68.8 17.7 68.4Q18 68 18 67.3V31.9Q18 31.2 17.7 30.8Q17.3 30.4 16.5 30.2L14.5 29.8Q13.4 29.5 13.4 28.4Q13.4 27.9 13.8 27.5Q14.2 27.2 15 27.2H30.8Q31.6 27.2 32 27.5Q32.4 27.9 32.4 28.4Q32.4 29.5 31.3 29.8Z',
  thai: 'M66.8 72.6Q61.9 72.6 59 70.2Q56.1 67.9 56.1 62.9Q56.1 58.2 58.9 55.7Q61.7 53.2 66.8 53.2H76.8V51Q76.8 47.8 75.1 46.1Q73.4 44.3 69.6 44.3Q66 44.3 63.9 45.9Q61.7 47.4 60.3 49.4L55.5 45.2Q56.5 43.6 57.9 42.3Q59.2 41 61 40.1Q62.7 39.2 65 38.7Q67.2 38.2 70.1 38.2Q77.2 38.2 80.9 41.4Q84.5 44.6 84.5 50.7V72H76.8V58.1H69.3Q64 58.1 64 62.4V63.5Q64 65.6 65.2 66.8Q66.4 68 68.5 68Q69.5 68 70.2 67.9L70.7 72.2Q70.2 72.4 69 72.5Q67.7 72.6 66.8 72.6Z'
};

// Inner SVG markup for the two letters, no outer <svg>. Both are solid
// fills, so one-colour reproduction is just passing the same colour twice.
export function markGlyphMarkup({ latin = MARK_COLORS.latin, thai = MARK_COLORS.thai } = {}) {
  const g = MARK_GEOMETRY;
  return `<path d="${g.latin}" fill="${latin}"/><path d="${g.thai}" fill="${thai}"/>`;
}

// A complete, standalone SVG document string. Used by the Node generators
// (favicon, PWA icons, brand kit) and by the social templates.
//
//   variant 'tile'      rounded ink tile, cream L, teal ล (default)
//   variant 'square'    same, full-bleed square: for OS-masked icons
//                       (maskable PWA, apple-touch), where the platform
//                       applies its own corner shape; `scale` shrinks the
//                       letters into the platform's safe zone
//   variant 'glyph'     no tile: the letters alone. Defaults to the
//                       on-dark colours; callers pass glyphOnLight
//   tile                override the tile colour
export function markSvg({ variant = 'tile', size, scale = 1, latin, thai, tile, label } = {}) {
  const dims = size ? ` width="${size}" height="${size}"` : '';
  const a11y = label ? ` role="img" aria-label="${label}"` : '';
  const fill = tile || MARK_COLORS.tile;
  let bg = '';
  if (variant === 'tile') bg = `<rect width="100" height="100" rx="${MARK_GEOMETRY.tileRadius}" fill="${fill}"/>`;
  if (variant === 'square') bg = `<rect width="100" height="100" fill="${fill}"/>`;
  const defaults = variant === 'glyph' ? MARK_COLORS.glyphOnDark : MARK_COLORS;
  const glyph = markGlyphMarkup({ latin: latin ?? defaults.latin, thai: thai ?? defaults.thai });
  const body = scale === 1 ? glyph : `<g transform="translate(50 50) scale(${scale}) translate(-50 -50)">${glyph}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${MARK_GEOMETRY.viewBox}"${dims}${a11y}>${bg}${body}</svg>`;
}

// HER FACE, where she is the one talking (see 19 Dec above). Not the
// mark. generate_app_icons.mjs cuts this crop of the 1024px portrait once
// into public/avatar/lexis-face.jpg, which the install bar shows. The
// source photo has a circular cut-out with white outside it, so a looser
// crop shows white corners.
export const FACE = {
  source: 'public/avatar/lexis-tutor-photo-open.jpg',
  crop: { x: 0.19, y: 0.11, size: 0.62 },
  file: 'avatar/lexis-face.jpg',
  px: 192,
  ring: '#0D9488'
};
