# frontend/scripts/images/extract_mark_glyphs.py
#
# One-off: turns the two letters of the LEXIS mark ("L" in Fraunces 600,
# "ล" in IBM Plex Sans Thai 600) into SVG path data in the mark's
# 0 0 100 100 viewBox, and prints them for MARK_GEOMETRY in
# src/brand/lexisMark.js. Outlines, not <text>, because favicon.svg is a
# standalone file that can't load the site's web fonts, and a fallback
# serif would change the mark on every machine.
#
# Needs fontTools + brotli (pip install fonttools brotli). Re-run only if
# the letters' size or position changes; the output is pasted, not built.
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

FONTS = sys.argv[1] if len(sys.argv) > 1 else 'public/fonts'

def glyph_path(font, char, size, center_x, baseline):
    gs = font.getGlyphSet()
    name = font.getBestCmap()[ord(char)]
    upm = font['head'].unitsPerEm
    s = size / upm
    bp = BoundsPen(gs); gs[name].draw(bp)
    xmin, _, xmax, _ = bp.bounds
    # Centre the ink, not the advance width, so side bearings don't skew it.
    dx = center_x - s * (xmin + xmax) / 2
    pen = SVGPathPen(gs, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
    gs[name].draw(TransformPen(pen, (s, 0, 0, -s, dx, baseline)))
    return pen.getCommands()

# Fraunces ships one variable file whose only axis is optical size; 48 is
# the display end without the hairlines of 144, which vanish at 16px.
fraunces = instantiateVariableFont(TTFont(f'{FONTS}/fraunces-600-var.woff2'), {'opsz': 48})
plex = TTFont(f'{FONTS}/ibm-plex-sans-thai-600.woff2')
print('latin:', glyph_path(fraunces, 'L', 64, 31, 72))
print('thai: ', glyph_path(plex, '\u0e25', 60, 70, 72))
