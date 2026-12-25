# LEXIS starter brand pack (Social Media OS)

Drafted 1 Dec 2026 from what is already in this repo. Nothing here is new
fact: every rule points at the file it came from, and that file wins if the
two ever disagree. This is the "knowledge layer" the Social Media OS loads
before research, content, community replies or reports.

Out of scope of `scripts/check-copy.mjs` on purpose, because it has to quote
the banned words. The weekly `CAPTIONS.md` files beside it are in scope.

## 1. Voice

Source: `brand-kit/README.md` (templates copy notes), `brand-kit/schedule/posts.mjs`.

- Warm, encouraging, low-pressure. Leads with the *feeling* of the moment
  ("ชี้ได้แต่พูดไม่ออก", "You already know the words. Saying them out loud
  is the hard part."), not with features.
- Short sentences. One natural English line the viewer can steal, then the
  practice invitation.
- Light humour is on-brand (Thinglish, "mai mai", nicknames). Never mocking
  the learner.
- Thai first for TikTok and LINE; English for Instagram, YouTube and
  Facebook's expat audience.
- Every caption ends on the trial line built from `facts.js`
  (`ทดลองฟรี {TRIAL.minutes} นาที ไม่ต้องผูกบัตร` / `{TRIAL.minutes} minutes free, no card`).

## 2. Offer

Source: `frontend/src/content/facts.js` only. Never type these numbers
anywhere else; build captions in `posts.mjs` so they are read from it.

- Free trial: `TRIAL.minutes` minutes, no card (`TRIAL.cardRequired: false`).
- Passes, one-off, nothing renews: Weekly Pass ฿`PRICING.weekly.thb` for
  `PRICING.weekly.days` days, Monthly Pass ฿`PRICING.monthly.thb` for
  `PRICING.monthly.days` days. Card or PromptPay. No VAT.
- Optional Community add-on: ฿`SPONSOR_ADDON_THB`, pay-it-forward fund.
- Launch offer LEXIS50 **expired 23 Oct 2026**. Do not mention it.
- Unique mechanism: talk out loud, get a spoken reply and gentle corrections
  in real time. Practise the conversation before you have to have it.

## 3. Content pillars

Derived from the 26 slots already in `posts.mjs` and the three reel batches.

1. **"The moment"**: an everyday situation that suddenly needs English
   (7-Eleven, Grab, coffee, directions, airport, a colleague's small talk).
2. **Work and career**: interviews, meetings, hotel and service jobs.
3. **Natural vs. Thinglish**: the phrase people say vs. the natural one, with humour.
4. **Learn Thai** (English audience only): tones, etiquette, nicknames.
5. **LEXIS Community**: the pay-it-forward fund. Values only, no money claims.

## 4. Ideal customer profile

Source: platform setup in `brand-kit/phone/platforms/*.txt`, reel briefs.

- **Primary (TikTok, LINE):** Thai adults, roughly 18 to 40, who read English
  better than they speak it. Service and tourism workers, office staff with
  foreign colleagues, job seekers, travellers.
  - Pains: freezing when spoken to, fear of being judged by Thai peers,
    no one to practise with, classroom English that never got spoken.
  - Desires: answer a foreigner without panic, pass an interview, sound natural.
  - Objections: "I'm too shy", "my grammar is bad", "is it another app I won't use?", price.
- **Secondary (Instagram, YouTube, Facebook expat groups):** English speakers
  living in or visiting Thailand who want to speak more Thai.

## 5. Banned words, claims and topics

Sources: `CLAUDE.md` scope section, `brand-kit/phone/platforms/*.txt` RULES
header, `scripts/check-copy.mjs`. The checker enforces most of these; run it.

- Never say or imply LEXIS is a person, a teacher or "real". She is a
  virtual conversation partner (คู่สนทนาเสมือน).
- Never mention tutors or language schools, not even to contrast.
- Never write "subscription", "per week", "per month", "/week", "/month",
  "cancel anytime", "unlimited".
- No outcome promises ("fluent in 30 days"), no user counts, reviews,
  testimonials, ratings or "#1" claims. None exist.
- No price or minutes that disagree with `facts.js`.
- No brand names in **paid** ads (7-Eleven, Grab): organic only.
- Synthetic-media flags stay on for every post (`isAigc`, `isAiGenerated`,
  `isAiGeneratedContent`), per `brand-kit/schedule/README.md`.
- Profile photo: `avatars/lexis-profile-photo.jpg` only. Its LEXIS banner
  stays on, and the bio describes the app (brand-kit README §0).

## 6. Past examples to learn from

No performance data is in the repo yet: nothing has been posted through
Metricool, and TikTok and Instagram are measured per channel only. Until the
first report, treat these as the house style rather than proven winners:

- `post-a-words`: "You already know the words. Saying them out loud is the hard part."
- `th-thinglish` (day 9): "Open the light" "Close the air" "Check bin".
- `th-airport` (day 10): "เซฟไว้ก่อนบิน ✈️" save-bait listicle.

## 7. Autopilot eligibility

LEXIS is the only brand in this session's repos where unattended scheduling
is defensible, because it has a deterministic copy gate
(`scripts/check-copy.mjs`), one fact source and a documented Metricool
queue. Even so, `brand-kit/schedule/README.md` requires the owner to confirm
the accounts are linked (say **"linked"**) before anything is scheduled.

Not eligible, and why:

- **Phiraya**: its own CLAUDE.md forbids posting without owner approval;
  contact details are blank, so every CTA would be a dead end.
- **CRF Garage**: no trading name yet.
- **Digital Renaissance**: no voice, offer or ICP files; both pipelines keep
  publishing disabled by design.
