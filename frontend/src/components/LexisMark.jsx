// frontend/src/components/LexisMark.jsx
//
// LEXIS's brand mark: an English L written the Thai way, starting with a
// loop, on a teal tile (25 Dec 2026; history below). Geometry and colours live in src/brand/lexisMark.js,
// which public/favicon.svg, the PWA icons and every brand-kit generator are
// built from too — this component only turns that data into JSX.
//
// HISTORY, kept because each version was a deliberate decision
//
//   18-19 Aug 2026  lucide's Sparkles replaced by a five-bar waveform: a
//                   four-point sparkle is generic-AI iconography and says
//                   nothing about a voice product.
//   4 Sep 2026      waveform redrawn from a mirrored 8/14/20/14/8 to the
//                   7/13/21/16/10 envelope of a spoken syllable, with the
//                   owner's agreement, because the mirror was the stock
//                   equalizer glyph.
//   23 Sep 2026     rebrand to direction B, chosen by the owner from four
//                   rendered directions. Even redrawn, a five-bar waveform is
//                   the default "audio" icon of every voice and podcast app;
//                   it could not be owned. The L is whose voice it is, the
//                   waves are the voice. The waveform's form lives on in
//                   WaveRule.jsx and the live session's audio meter.
//   27 Sep 2026     same idea, heavier and warmer: amber gradient tile,
//                   filled navy L, white waves. The owner found the stroked
//                   version weak and the site bleak; the rejected concepts
//                   and the reasons are in src/brand/lexisMark.js.
//   19 Dec 2026     L + ล on an ink tile. The owner found the amber tile off
//                   the site's cream / ink / teal theme; of four rendered
//                   directions they chose "both": the letters as the mark,
//                   LEXIS's face wherever she is the one talking (hero,
//                   install bar), never as the icon. Reasons in lexisMark.js.
//   25 Dec 2026     the looped L on teal. The owner found L + ล boring and
//                   generic, and the ล read as a Latin "a" ("La"). Reasons
//                   and the two rejected ideas are in lexisMark.js.
//
// WHY THE COMPONENT NOW DRAWS ITS OWN TILE
//
// The old mark was a bare glyph in currentColor, and every one of its nine
// call sites wrapped it in the same hand-copied teal chip
// (p-2 bg-teal-600/10 border ... rounded-xl text-teal-700). B *is* a tile —
// navy, white, amber are part of the mark, not a theme applied to it — so
// the tile is drawn here and the call sites just size it. One copy of the
// badge instead of nine.
//
// variant="glyph" drops the tile: the cream letter alone, for dark surfaces.
//
// ACCESSIBILITY
//
// Decorative by default. Every call site places this immediately beside a
// <span>LEXIS</span>, so labelling it made pages announce "LEXIS LEXIS".
// Pass `label` only where the mark is the only thing naming the product.
import { MARK_COLORS, MARK_GEOMETRY } from '../brand/lexisMark.js';

export default function LexisMark({ className, label, variant = 'tile' }) {
  const decorative = !label;
  const g = MARK_GEOMETRY;
  const color = variant === 'glyph' ? MARK_COLORS.glyphOnDark : MARK_COLORS.line;
  return (
    <svg
      viewBox={g.viewBox}
      className={className}
      {...(decorative
        ? { 'aria-hidden': 'true', focusable: 'false' }
        : { role: 'img', 'aria-label': label })}
    >
      {variant === 'tile' && <rect width="100" height="100" rx={g.tileRadius} fill={MARK_COLORS.tile} />}
      <g fill="none" stroke={color} strokeWidth={g.strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d={g.stroke} />
        <circle {...g.loop} />
      </g>
    </svg>
  );
}
