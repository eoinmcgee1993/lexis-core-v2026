# brand-kit/avatars/build_profile_photo.py
#
# LEXIS's social profile photo: photography/lexis-03 (cream) over a teal
# LEXIS banner. Owner's direction, 25 Dec 2026: the logo alone was too dull
# for a profile picture, so this overrides the "use the mark" default in
# brand-kit/README.md section 0. The LEXIS banner stays on it so the account
# reads as a brand, not as a private person.
#
# Tuning, each from a version the owner turned down: the first looked blurry
# (soft, pale light), hence the contrast and sharpening; the second was
# cropped so close the banner sat under the chin, hence this looser crop.
#
# Run with: python3 brand-kit/avatars/build_profile_photo.py
# Needs Pillow, fonttools and brotli.
import io
from pathlib import Path
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'brand-kit/photography/lexis-03-portrait-cream-listening.jpg'
OUT = Path(__file__).with_name('lexis-profile-photo.jpg')
N, X, Y, W = 1440, 150, 110, 1780  # output px; crop origin and side in the source

woff = TTFont(ROOT / 'frontend/public/fonts/fraunces-600-var.woff2')
woff.flavor = None
ttf = io.BytesIO()
woff.save(ttf)
ttf.seek(0)

im = Image.open(SRC).convert('RGB').crop((X, Y, X + W, Y + W)).resize((N, N), Image.LANCZOS)
im = ImageEnhance.Brightness(im).enhance(.96)
im = ImageEnhance.Contrast(im).enhance(1.17)
im = ImageEnhance.Color(im).enhance(1.05)
im = im.filter(ImageFilter.UnsharpMask(14, 22, 2)).filter(ImageFilter.UnsharpMask(1.6, 70, 2))

draw = ImageDraw.Draw(im)
top = int(N * .815)
draw.rectangle((0, top, N, N), fill='#0D9488')
font, track = ImageFont.truetype(ttf, 150), 14
widths = [font.getlength(c) for c in 'LEXIS']
x = (N - sum(widths) - track * 4) / 2
for c, w in zip('LEXIS', widths):
    draw.text((x, top + int(N * .08)), c, font=font, fill='#FAFAF7', anchor='lm')
    x += w + track
im.save(OUT, quality=95, subsampling=0)
print('wrote', OUT.name)
