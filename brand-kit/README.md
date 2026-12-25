# LEXIS Brand Kit

Assembled 21 Aug 2026, rebuilt in full 26 Aug 2026. Everything here is
built from what already exists in the product and codebase: the real logo
mark, the real depiction of LEXIS, the real palette and type from
`scripts/design/lexis-visual-system.md`, and only verified facts (pricing,
trial terms, what the product actually does) read out of
`frontend/src/content/facts.js`. Nothing here invents a new logo, a new
face, a user count, a testimonial, or a superlative claim ("#1 in
Thailand," "trusted by thousands") that isn't backed by something real,
the same discipline as every other piece of copy shipped on
learnwithlexis.com this cycle. If you want to add a real number or claim
later (a user count, a partner name, a press mention), swap it in
deliberately; don't let anyone (human or AI) pad this with a
plausible-sounding fake one.

**Regenerate everything with one command**, run from inside `frontend/`:

```
node scripts/images/generate_brand_kit_assets.mjs
```

Never re-export one of these by hand. The script is the source of truth
for sizing and treatment, so a hand-made one-off drifts from the rest
immediately.

## 0a. The photo library

`photography/` holds ten images of LEXIS, generated 27 Aug 2026 from the one
original portrait using Nano Banana Pro (Gemini) with the original as an
identity reference. Every frame was checked against the original before it
was kept.

**That check is not optional, and it is the whole reason this folder exists.**
Two other tools were tried first and both silently replaced her with a
different person: Canva dropped in an unrelated stock model, and Higgsfield's
`soul_2` copied the styling (teal blouse, navy trousers, blue backdrop) while
generating four different women, one of them blonde. Most image tools condition
on *style*, not identity. If you generate more of her, put the new frame next
to `frontend/public/avatar/lexis-tutor-photo.jpg` and actually look, every time.

| File | Shot for |
|---|---|
| `01-portrait-black-smile` | Square, warm smile, black. Avatars, general use. |
| `02-portrait-black-speaking` | Square, mid-sentence. The best single image for a voice product. |
| `03-portrait-cream-listening` | Square, listening, warm cream. Light-background layouts. |
| `05-vertical-black-headroom` | 3:4 with empty space above her for a headline. |
| `07-banner-black-right` | 16:9, her on the right, two thirds empty black. Every wide cover. |
| `09-story-black-lower` | 9:16, her low in frame, empty above. Stories and Reels. |
| `10-closecrop-black` | Square, tight face crop. Split layouts, intimate pieces. |
| `11-portrait-teal-overshoulder` | Square, over the shoulder, teal ground. Variety. |
| `12`, `13` | Square alternates, speaking and smiling. |

Stored as JPEG at 2048px long edge (5.4MB total, down from 66MB of PNG).
Nothing in this kit composites larger than 2048.

## 0. Read this before you post LEXIS's face anywhere

`avatars/lexis-photo-*` are crops of a **synthetic, generated portrait**
(see `scripts/avatar/lexis-tutor-photo-notes.md` for provenance). She is
not a real person and there is no photographer or model release behind
her, because there is nobody to release.

Inside the product that is uncontroversial: she is the tutor's avatar, and
the privacy page describes what the product is. Using the same face as
the **public profile photo of a brand account** is a different thing, and
worth deciding deliberately rather than by default:

- Meta, TikTok and YouTube all now have synthetic-media labelling rules
  for realistic AI-generated people. Those rules move; check each
  platform's current policy at the moment you set the account up, don't
  take this paragraph as current.
- A viewer who assumes she is a real teacher, and later learns otherwise,
  has been misled even though no individual claim was false.
- The site itself carries no "AI-generated" caption, a deliberate
  positioning call made 20 Aug 2026 and still in effect. That decision
  was made about the website. It was not a decision about social profile
  photos, and it does not automatically extend to them.

**Decided 25 Dec 2026 (owner):** her photo is the profile picture, as
`avatars/lexis-profile-photo.jpg`, because the logo alone was too dull to
stop anyone scrolling. Two things come with that choice and are not
optional: the LEXIS banner stays on the picture, and the bio describes the
app and never speaks as though someone in the photo runs the account. Synthetic-media labels
stay on for every post. If a platform objects, fall back to the mark.

**The original, safer default:** use the mark
(`avatars/lexis-mark-avatar-*`) as the profile photo for the brand
account, and use LEXIS's face inside the content, where the surrounding
post makes it obvious she is the product's tutor persona rather than a
staff member. That gets you the warmth of a face without the profile
photo itself making a claim about who is behind the account.

Both sets are generated so the choice is yours; this is a flag, not a
refusal.

## 1. Logo

The mark is **the looped L**: one English L written the way a Thai letter
is, starting with a small loop, its foot lifting at the end like a smile,
in cream on a teal tile (25 Dec 2026). It puts both languages in one
letter and stays legible at 16px. It's
the favicon, the installed-app icon, the header badge on every page, and
every avatar and lockup in this kit.

LEXIS's **face is not the mark.** Her portrait goes wherever she is the
one talking (the landing-page hero, the install bar, on-camera reels);
the letter is the logo. The owner chose that split after seeing the
two combined in one icon, where the face shrank to a dot.

From 19 to 25 Dec 2026 the mark was "L + ล", the two letters side by side
on ink. The owner found it boring, and the ล read as a Latin "a" ("La").
Before that, from 23 Sep 2026, it was "L, speaking": a navy L with
two sound waves on an amber tile. The owner found the amber off the
site's cream / ink / teal theme. It replaced a five-bar waveform (the
stock "audio" icon of every voice app). Reasons for each change are in
`lexisMark.js`.

Its geometry lives in exactly one place, `frontend/src/brand/lexisMark.js`.
Everything below is generated from it by
`frontend/scripts/images/generate_brand_kit_mark.mjs` — change the mark
there and re-run, never edit these files by hand.

### `logo/` — the mark

Real, editable SVG, plus PNG exports.

| File | Use |
|---|---|
| `lexis-mark.svg` | The tile: teal, cream letter. The primary form — favicon, app icon, headers. |
| `lexis-mark-square.svg` | Same, full-bleed square. For platforms that apply their own corner mask. |
| `lexis-mark-glyph-light.svg` | No tile: teal letter, transparent. On cream/white surfaces. |
| `lexis-mark-glyph-dark.svg` | No tile: cream letter, transparent. On navy or dark photography. |
| `lexis-mark-mono-ink.svg` / `lexis-mark-mono-white.svg` | One flat colour. Print, embroidery, stamps — anywhere colour is unavailable. |
| `lexis-mark-{1024,512,256,192,180,128,64,32}.png` | Raster tile at every size a platform asks for. 180 is Apple touch icon, 192/512 are PWA. |
| `lexis-mark-{square,glyph-light,glyph-dark,mono-ink,mono-white}-1024.png` | Raster of each other variant, transparent background. |

### `wordmark/` — text logos and lockups

Set in Fraunces 600, the site's real display face. **These are PNG, not
SVG, on purpose:** an SVG wordmark would either need Fraunces converted to
outlines (no tool for that in this repo) or would name the font family and
silently fall back to Georgia on any machine without Fraunces installed,
which is worse than a raster in a brand kit. All are rendered at 2x with
transparent backgrounds.

| File | Use |
|---|---|
| `lexis-wordmark-{ink,white,teal}.png` | Text logo alone, no mark. When the mark already appears elsewhere in the layout. |
| `lexis-lockup-horizontal-{light,dark}.png` | Mark + wordmark side by side. The default lockup: email signatures, letterheads, wide headers. |
| `lexis-lockup-stacked-{light,dark}.png` | Mark over wordmark over the one-line pitch. For square and tall spaces. |
| `lexis-lockup-stacked-th.png` | Stacked lockup with the Thai pitch, set in IBM Plex Sans Thai. |

"light" means built for a light background; "dark" means built for a dark
one. Both have transparent backgrounds, so pick by the surface you're
placing it on.

### `avatars/` — square profile photos

Every platform in this kit (Instagram, Facebook, TikTok, LINE, X,
YouTube, LinkedIn) crops a square upload to a circle. Both sets below are
centred for that crop.

| File | What it is |
|---|---|
| `lexis-mark-avatar-{1024,512,400,180,128}.png` | The mark, full-bleed teal, letter inset so a circular crop never clips it. The fallback profile photo, see §0. |
| `lexis-profile-photo.jpg` | **The profile photo for every LEXIS account** (25 Dec 2026, see §0): her portrait on cream over a teal LEXIS banner. Built by `build_profile_photo.py`. |
| `lexis-photo-circle-{1024,512,400,180,128}.png` | LEXIS's portrait, circular, transparent corners. |
| `lexis-photo-navy-{1024,512,400}.png` | Same portrait on a navy square, for anywhere shown square rather than circular. |
| `lexis-photo-ring-{1024,512,400}.png` | Same portrait with the teal ring the live conversation screen uses. The most on-brand of the three. |

Upload the largest size the platform accepts and let it downscale; its
resampling beats shipping it a small file.

### `covers/` — one per platform that asks for a banner

Sized to each platform's own current spec. Re-check the spec before
uploading; platforms change these without notice.

| File | Platform |
|---|---|
| `x-header-1500x500.png` | X / Twitter header. Content is centred and kept clear of the bottom-left profile-photo overlap. |
| `youtube-channel-2560x1440.png` | YouTube channel art. Everything sits inside the 1546x423 centre safe area, so it survives the TV/desktop/mobile crops. |
| `linkedin-page-1128x191.png` | LinkedIn company page banner. |
| `facebook-cover-820x312.png` | Facebook page cover (desktop spec). |
| `line-oa-cover-1080x878.png` | LINE Official Account cover. Thai copy, since that account's audience is Thai. |
| `og-share-card-1200x630.png` | Generic link-preview card, for anywhere you need one that isn't the site's own auto-generated OG image. |

### `templates/` — ready to post

Finished posts, not layered files. Every line of copy on them is a
verified product fact.

| File | Content |
|---|---|
Rebuilt 27 Aug 2026 against the photo library. The first version was one
layout stretched across every size, with a hole in the middle of each square
post and the photo used in three pieces out of twelve. There are now **three
distinct square layouts**, used deliberately:

| Layout | What it is | When to use it |
|---|---|---|
| **A, photo-led** | Full-bleed portrait, gradient scrim, headline low-left under a short teal rule. | The default. Strongest scroll-stopper. |
| **B, split** | Photo in the top 58%, type in solid black beneath. | When the line is short and wants room. |
| **C, type-led** | Black field, small circular portrait top-right, large quiet headline. | When the words carry it. Good in a grid between photo-led posts. |

| File | Layout | Line |
|---|---|---|
| `post-a-words.png` | A | "You already know the words. Saying them out loud is the hard part." |
| `post-a-course.png` | A | "You don't need another course. You need someone to talk to." |
| `post-b-reading.png` | B | "Reading English is not speaking English." |
| `post-b-th.png` | B | Thai: you already know the words |
| `post-c-before.png` | C | "Practice the conversation before you have to have it." |
| `post-c-room.png` | C | "No class. No audience. Just you talking." |
| `story-en.png` | Story | Full-bleed vertical, amber CTA. |
| `story-th.png` | Story | Same, Thai. |

**On the copy.** The earlier lines were feature statements and read as
lifeless. These lead with the feeling of the problem rather than the
mechanics of the product. Every one is still defensible: they describe the
experience of using it, not a claim about results. Change them at the top of
`generate_brand_kit_social.mjs`, never in the PNGs.

To change the copy on any of these, edit the strings at the top of
`generate_brand_kit_assets.mjs` and re-run it. Don't edit the PNGs.

**Usage rules for the mark:**
- Don't recolour it outside the combinations shipped above.
- Don't stretch it off 1:1. Every export already is square.
- Don't recolour it: navy, white and amber are part of the mark. On a dark
  surface use `glyph-dark` or the tile with a hairline edge (as the social
  pieces do), not a recoloured tile.
- Leave clear space around the tile at least equal to the L's stroke width
  on every side.

## 2. Color

Pulled directly from `frontend/tailwind.config.js`'s `lexis-*` tokens —
the same values the live site uses, not a separate "marketing palette."

| Token | Hex | Use |
|---|---|---|
| Teal (live accent) | `#0D9488` | Links and the live/voice accent. (It was also the logo colour until the 23 Sep 2026 rebrand; the mark is now navy + amber.) Tailwind's stock `teal-600`, not a custom token. |
| Amber (action) | `#FF9E00` | The *only* action/CTA color sitewide — every "Try It Free" / "Get Started" button. Don't use it for anything that isn't a primary action; that discipline is why it still reads as "go" everywhere it appears. |
| Navy (deep canvas) | `#050B14` | Reserved for the live conversation screen and now this kit's cover/banner assets — deliberately never used as a marketing-page background (see the interface audit this kit's design choices follow). |
| Ink (text) | `#1E293B` | Primary text on light surfaces. |
| Canvas (warm neutral) | `#FAFAF7` | Background for every warm/light page. |

## 3. Typography

- **Display/headlines (Latin):** Fraunces, weight 600, self-hosted
  (`frontend/public/fonts/fraunces-600-var.woff2`). Falls back to
  Georgia/serif.

  **This is a variable font on the `opsz` (optical size) axis, and that
  matters.** Fraunces is an optical-size family: its small cuts have
  exaggerated stroke contrast and chunky serifs so they hold up at 14px,
  and those same compensations look distorted blown up to a headline. The
  file shipping here until 26 Aug 2026 was a static small-optical-size cut,
  which is exactly why display type across the site and the first version
  of this kit looked wrong. Browsers apply `font-optical-sizing: auto` by
  default, so with the axis left live every size now gets the cut it was
  drawn for, with no per-size CSS.

  If you ever hand this font to a designer or a print shop, tell them the
  same thing: set the optical size to match the size they are setting at.
  And if you rebuild the file, use
  `frontend/scripts/fonts/build_fraunces_subset.py`, never a hand-picked
  static download. Two axes in this family default to values you do not
  want (`opsz` to 9, the smallest cut; `WONK` to 1, wonky alternates ON).
- **Body (Latin):** system sans stack (no webfont — see
  `tailwind.config.js`'s comment on why: a named-but-never-loaded font is
  worse than an honest system-font fallback).
- **Thai (any weight/role):** IBM Plex Sans Thai, 400/600, self-hosted
  (`frontend/public/fonts/ibm-plex-sans-thai-*.woff2`), added 21 Aug 2026
  specifically because Thai text previously had no dedicated typography at
  all. Use this for any new Thai-language creative, not the Latin faces
  above (neither has Thai glyph coverage).

## 4. Voice

- Personify LEXIS as "her/she," not "it," in any copy talking about her as
  a conversation partner — established sitewide since 20 Aug 2026.
- No em dashes anywhere (a deliberate, sitewide, verified-by-script rule —
  see `verify-final.mjs`'s em-dash sweep). Use a period, comma, or colon
  instead.
- No superlatives that aren't backed by something real: no "best,"
  "only," "#1," "trusted by," or invented numbers. Every claim in this kit
  is something the product actually, verifiably does today.
- No "AI-generated" / "AI-powered" framing in marketing copy — a
  deliberate, direct product-positioning call made 20 Aug 2026, still in
  effect. (Legal/liability copy on Terms/Privacy still says "AI model"
  where it needs to; that's a different context.)

---

## 5. Social bios

Every bio below states the same real facts (voice-first, English + Thai,
free 15-minute trial with no card, then a one-off ฿199 7-day or ฿599 30-day pass that never renews),
sized to fit each platform's own limit. Swap in the right link
(`learnwithlexis.com`) in whichever field each platform gives you for one —
none of these bios below try to cram the URL into the text itself.

### Instagram (150 characters)
**EN:** Voice-first speaking practice for English & Thai. A real live conversation, not a chatbot: gentle corrections as you talk. Free 15-min trial, no card.

**TH:** ฝึกพูดภาษาอังกฤษและภาษาไทยด้วยเสียงจริง คุยสดกับ LEXIS ไม่ใช่แชทบอท แก้ไขให้อย่างอ่อนโยนระหว่างพูด ทดลองฟรี 15 นาที ไม่ต้องผูกบัตร

### TikTok (80 characters)
**EN:** Practice English & Thai out loud. Real voice, gentle live corrections.

**TH:** ฝึกพูดอังกฤษ-ไทยออกเสียงจริง คุยสด แก้ให้อย่างอ่อนโยน ทดลองฟรี 15 นาที

### Facebook Page (short description, ~255 characters)
**EN:** LEXIS is a voice conversation partner for practicing spoken English and Thai. Talk out loud, get gentle real-time corrections, and see what to work on next. Free 15-minute trial, no card required. Then a one-off pass: ฿199 for 7 days or ฿599 for 30.

**TH:** LEXIS คือคู่สนทนาสำหรับฝึกพูดภาษาอังกฤษและภาษาไทย พูดออกเสียงจริง รับคำแนะนำแบบเรียลไทม์อย่างอ่อนโยน แล้วดูว่าควรฝึกอะไรต่อ ทดลองฟรี 15 นาที ไม่ต้องผูกบัตร หลังจากนั้นจ่ายครั้งเดียว ฿199 ใช้ได้ 7 วัน หรือ ฿599 ใช้ได้ 30 วัน

### LINE Official Account (short intro)
*I don't have hands-on LINE OA admin experience to confirm its exact field limits — treat this as a starting draft to fit into whatever field LINE gives you at setup, not a verified-to-fit string the way the others above are.*

**EN:** Talk out loud, practice English or Thai, get gentle live corrections. Free 15-min trial.

**TH:** คุยออกเสียงจริง ฝึกอังกฤษหรือไทย รับคำแนะนำสด ๆ อย่างอ่อนโยน ทดลองฟรี 15 นาที

---

## 6. Ad copy (ready to paste into Meta/TikTok/Google ad managers)

Creative only — audience targeting, budget, and which platform to actually
run these on is a separate decision (see the delegation brief). Every line
below is a real, verified product fact; nothing here needs a legal review
for an unsubstantiated claim.

### Headlines (short — feed ads, display ads)
- EN: "Practice speaking English out loud, not typing."
- EN: "A real conversation partner, not a course."
- EN: "Free 15 minutes. No card. Just talk."
- TH: "ฝึกพูดภาษาอังกฤษออกเสียงจริง ไม่ใช่แค่พิมพ์"
- TH: "ทดลองฟรี 15 นาที ไม่ต้องผูกบัตร แค่เริ่มพูด"

### Body copy (feed ads)
- EN: "LEXIS listens, replies instantly, and corrects your English or Thai gently as you talk, out loud, no scripts. Free 15-minute trial, no card required."
- EN: "Stuck reading textbooks instead of actually speaking? LEXIS is a live voice conversation partner, available any time, correcting you gently as you go. Try 15 minutes free."
- TH: "LEXIS ฟัง ตอบกลับทันที และช่วยแก้ไขภาษาอังกฤษหรือภาษาไทยให้อย่างอ่อนโยนระหว่างที่คุณพูด ทดลองฟรี 15 นาที ไม่ต้องผูกบัตร"

### Call to action
- EN: "Try It Free" (matches the site's own CTA button — keep ad and
  landing-page language identical, a real conversion-rate factor).
- TH: "ลองใช้ฟรี"

---

## 7. What's deliberately not in this kit

- **No second logo or mascot.** The one mark (§1) is used everywhere;
  inventing a social-only logo would fragment the brand rather than extend it.
- **No fabricated social proof.** No follower counts, review scores, or
  "as seen in" claims — none of that exists yet. Add it here the day it's
  real.
- **No LINE/TikTok business-account setup.** This kit gives you the
  creative to paste in once those accounts exist; creating the accounts
  themselves is an action step, covered in the delegation brief, not a
  design decision.
- **No editable source files.** No .ai, .psd, .fig or layered .svg for
  the composed pieces. The generator script *is* the editable source:
  change a string or a colour at the top of it and re-run. If a designer
  later needs true layered files, they should rebuild from the mark SVG
  and the tokens in §2/§3 rather than tracing these PNGs.
- **No video, motion or audiogram templates.** Worth having for TikTok
  and Reels, but they are a different craft from static layout and would
  need a real editing pass, not a generated still.
- **No second face or alternate persona.** One LEXIS, the one already in
  the product. See §0 on where it is and isn't appropriate to use her.
