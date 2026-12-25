// frontend/src/brand/lexisMark.js
//
// THE LEXIS mark, as data. Current mark: "the looped L" (25 Dec 2026, last
// section of this comment). Before it, 19-25 Dec 2026: "L + ล". Before it, from 23 Sep 2026: direction B, "L,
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
//
// 25 DEC 2026: THE LOOPED L
//
// The owner called L + ล "very boring" and generic. Looking at it fresh, it
// also had a real fault: beside an English L, the ล reads as a Latin "a",
// so anyone new saw "La". Three ideas were drawn (an L wearing the Thai
// tone mark ไม้โท; an L written the Thai way; เล็กซิส in brush lettering) and
// the owner left the choice to us:
//
//   - PICKED: one English L, written the way a Thai letter is. Most Thai
//     consonants start with a small loop (หัว, the "head"), so this L does,
//     and the foot lifts at the end like a smile. Both languages are in one
//     letter instead of two standing side by side, and it is our own
//     drawing, not a letter from a font.
//   - Rejected: the tone mark, because no Thai reader has ever seen one on
//     a Latin letter and it may read as a mistake; the brush lettering,
//     because it is illegible at 16px and it is a stock font.
//   - Five versions of the foot were compared at 190, 60, 32 and 16px. The
//     rounder ones read as a hook or an "e"; a dead-flat foot lost the
//     smile. This one keeps a flat run, then lifts.
//
// Teal tile, not ink: the ink tile vanished on the site's own ink header
// and needed a ring there. Amber stays the one "do something" colour.
//
// One stroke, one colour: a second colour for the loop was tried on dark
// and split the letter into a dot and a hook. Ink spans x 21-80, y 14.5-85.
//
// The L + ล outlines (cut from Fraunces and IBM Plex Sans Thai) and the
// script that cut them are in git history, last at commit 3499c07.

export const MARK_COLORS = {
  tile: '#0D9488',        // teal-600, the site's own
  line: '#FAFAF7',        // lexis-canvas
  glyphOnDark: '#FAFAF7', // no tile, on dark surfaces
  glyphOnLight: '#0D9488' // no tile, on light surfaces
};

export const MARK_GEOMETRY = {
  viewBox: '0 0 100 100',
  tileRadius: 24,
  strokeWidth: 11,
  // Stem down, round the corner, flat run, lift.
  stroke: 'M26.5 31.5V69.5Q26.5 79.5 36.5 79.5H60.5Q71.5 79.5 74.5 68.5',
  // The head: its left edge runs down the stem's centre line.
  loop: { cx: 38, cy: 31.5, r: 11.5 }
};

// Inner SVG markup for the letter, no outer <svg>. One colour.
export function markGlyphMarkup({ color = MARK_COLORS.line } = {}) {
  const { stroke, strokeWidth, loop } = MARK_GEOMETRY;
  return `<g fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"><path d="${stroke}"/><circle cx="${loop.cx}" cy="${loop.cy}" r="${loop.r}"/></g>`;
}

// A complete, standalone SVG document string. Used by the Node generators
// (favicon, PWA icons, brand kit) and by the social templates.
//
//   variant 'tile'      rounded teal tile, cream letter (default)
//   variant 'square'    same, full-bleed square: for OS-masked icons
//                       (maskable PWA, apple-touch), where the platform
//                       applies its own corner shape; `scale` shrinks the
//                       letter into the platform's safe zone
//   variant 'glyph'     no tile: the letter alone. Defaults to the
//                       on-dark colour; callers pass glyphOnLight
//   color, tile         override the letter's or the tile's colour
export function markSvg({ variant = 'tile', size, scale = 1, color, tile, label } = {}) {
  const dims = size ? ` width="${size}" height="${size}"` : '';
  const a11y = label ? ` role="img" aria-label="${label}"` : '';
  const fill = tile || MARK_COLORS.tile;
  let bg = '';
  if (variant === 'tile') bg = `<rect width="100" height="100" rx="${MARK_GEOMETRY.tileRadius}" fill="${fill}"/>`;
  if (variant === 'square') bg = `<rect width="100" height="100" fill="${fill}"/>`;
  const glyph = markGlyphMarkup({ color: color ?? (variant === 'glyph' ? MARK_COLORS.glyphOnDark : MARK_COLORS.line) });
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
