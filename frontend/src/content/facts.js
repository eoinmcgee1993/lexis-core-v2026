// frontend/src/content/facts.js
//
// Single source of truth for every price, trial term, and FAQ answer —
// per the remediation brief's "one fact, one source" rule: no other file
// should hardcode a price, the trial length, or FAQ copy. Everything
// that displays or claims one of these imports it from here instead.
//
// Before this file existed, the trial was described three incompatible
// ways across the app ("Free 30-minute trial" in the hero, "3 Practice
// Sessions (30 Mins)" on the pricing card, "a free 30-minute trial" in
// the FAQ + JSON-LD) — and once a machine-readable version (JSON-LD)
// existed, that inconsistency was being published as fact, not just
// inconsistent in the UI.

export const CURRENCY = 'THB';

// Confirmed directly against backend/app.mjs + backend/supabase-schema.sql
// rather than assumed: the only real enforcement is
// `seconds_used < max_allowed_seconds` (max_allowed_seconds defaults to
// 900 = 15 minutes total, however split across sessions). There is no
// session-count cap anywhere in the backend — "3 Practice Sessions (30
// Mins)", which used to be on the pricing card, was simply wrong copy,
// not a second real rule that needed reconciling with the minute ceiling.
// Paying subscribers are separately bounded by a per-period fair-use
// ceiling (FAIR_USE_MINUTES in backend/app.mjs), which is not a trial
// limit and is not surfaced in any of the copy below.
export const TRIAL = {
  minutes: 15,
  cardRequired: false
};

// `days` is how long each pass grants access for, and it is the same
// number as PERIOD_DAYS in backend/app.mjs and the window in
// record_heartbeat — a pass IS one fair-use period. `unitCode` is the
// ISO 8601 duration code for the structured-data offer (WEE = week,
// MON = month), describing the pass length, not a billing frequency.
export const PRICING = {
  weekly: { thb: 199, period: 'week', days: 7, unitCode: 'WEE' },
  monthly: { thb: 599, period: 'month', days: 30, unitCode: 'MON' }
};

// The per-period fair-use ceiling, mirroring FAIR_USE_MINUTES in
// backend/app.mjs. These two must agree; the backend is the enforcement and
// this is the disclosure, and a ceiling that is enforced but not disclosed
// is the problem this export exists to end.
//
// Until now it was surfaced NOWHERE in user-facing copy — not on the
// pricing page, not in the FAQ, not in the Terms, which themselves said
// "unlimited practice". A paid product with an undisclosed usage limit is
// not a positioning question, it is a claim that cannot be supported, and
// this file's whole reason for existing is that a commercial claim is
// treated here as a factual assertion.
//
// Note this does NOT decide whether the cards say "unlimited". Plenty of
// products say it and carry a fair-use clause; that is a positioning call
// for whoever owns the pricing. What it does is make the clause exist, so
// the word is defensible instead of false.
//
// If FAIR_USE_WEEKLY_MINUTES / FAIR_USE_MONTHLY_MINUTES are ever set in the
// backend environment, these numbers go stale — same hazard the price
// constants have always had, and the same answer: change it here, and every
// page that shows it follows.
export const FAIR_USE = {
  weekly: { minutes: 150 },
  monthly: { minutes: 450 }
};

// Passes are one-off purchases, not subscriptions (2 Sep 2026). The reason
// is PromptPay: Thailand pays by bank QR, and Stripe cannot offer PromptPay
// in a subscription-mode Checkout at all — so the choice was between
// recurring billing and being payable by most of the country. See the
// /api/stripe/checkout comment in backend/app.mjs.
//
// This flag exists so no page has to re-decide how to phrase it, and so
// "cancel anytime" cannot creep back into the copy: there is nothing to
// cancel, and saying otherwise on a pricing page is a consumer-law claim,
// not a turn of phrase.
export const BILLING = {
  autoRenews: false
};

// LEXIS Community's pay-it-forward checkout add-on (PricingPage.jsx,
// CommunityPage.jsx). Kept in sync by hand with the identical constant in
// backend/app.mjs (SPONSOR_ADDON_THB) — the two can't share an import
// across the frontend/backend deploy boundary, same situation as
// STRIPE_PRICES' comment above about the Stripe-side amounts.
export const SPONSOR_ADDON_THB = 50;

// Launch promotion (23 Sep 2026, owner chose "option A"). Stripe is the
// source of truth: coupon zPOrJOMC / promotion code LEXIS50 on the Clearmark
// account, 50% off, restricted to the Weekly Pass product, 100 redemptions,
// expiring 2026-10-23 23:59 Bangkok. This mirrors it for display, the same
// hand-kept way SPONSOR_ADDON_THB mirrors backend/app.mjs — change one,
// change the other in the same commit.
//
// launchOfferActive() gates every mention of it, so the pricing page stops
// advertising the code the moment it expires rather than whenever someone
// remembers to delete a banner. It cannot know how many of the 100 remain
// (that would need a live Stripe read), which is why the copy says "first
// 100" and "while codes last" rather than a count.
//
// There is no "per day" or "best value" figure anywhere in it on purpose:
// see MONTHLY_SAVINGS_VS_WEEKLY_PCT below for why those were removed.
export const LAUNCH_OFFER = {
  code: 'LEXIS50',
  percentOff: 50,
  tier: 'weekly',
  maxRedemptions: 100,
  endsAt: '2026-10-23T23:59:59+07:00'
};
export const launchOfferActive = (now = Date.now()) => now < Date.parse(LAUNCH_OFFER.endsAt);
// ฿99.50 today. Two decimals only when there are satang to show.
export const LAUNCH_OFFER_PRICE_THB = (() => {
  const v = (PRICING[LAUNCH_OFFER.tier].thb * (100 - LAUNCH_OFFER.percentOff)) / 100;
  return Number.isInteger(v) ? String(v) : v.toFixed(2);
})();

// Confirmed directly by Eoin (remediation brief §7.3) — no VAT applies
// because the business isn't VAT-registered. Distinct from "VAT is
// included in the displayed price," which would be a different claim.
export const VAT = {
  registered: false
};

// "Best value — about 25% less than 4 weeks at the weekly rate" was
// computed here so the claim could not go stale if a price changed.
//
// RETIRED FROM THE PRICING CARD, 4 Sep 2026, and the reason matters more
// than the constant. The percentage is true on PRICE — 4 x ฿199 = ฿796
// against ฿599 — but it compares days of access while saying nothing about
// practice time, and the cards now state the minutes. Run the numbers the
// way a reader can once both are visible:
//
//   4 weekly passes   ฿796  ->  600 minutes over 28 days   ฿1.327/minute
//   1 monthly pass    ฿599  ->  450 minutes over 30 days   ฿1.331/minute
//
// The tiers are within 0.3% of each other per minute — by design; the
// fair-use suite already asserts they are symmetric per baht-day. So a
// "25% less" badge sitting beside "450 minutes" invites a comparison it
// loses, and disclosing the minutes is what would have turned a defensible
// claim into a misleading one. This file's whole premise is that a
// commercial claim is a factual assertion, so the claim goes rather than
// the disclosure.
//
// Kept exported, not deleted: it is still the correct number for the
// access-duration comparison, and scripts/unit-economics.mjs is the sort
// of place that legitimately wants it. What replaced it on the card is
// MONTHLY_MINUTES_MULTIPLE below — a fact that survives the disclosure.
export const MONTHLY_SAVINGS_VS_WEEKLY_PCT = Math.round(
  ((PRICING.weekly.thb * 4 - PRICING.monthly.thb) / (PRICING.weekly.thb * 4)) * 100
);

// How much more practice time a monthly pass carries than a weekly one.
// Exactly 3 on today's numbers, and derived rather than typed so it follows
// FAIR_USE the way every other figure on the pricing page follows this file.
//
// This is what the monthly card claims now. It is the honest form of "best
// value": more practice in one purchase, stated in the same unit the card
// has just used, instead of a discount that only holds if you ignore that
// unit. Rounded to one decimal so a future ceiling change cannot silently
// print "3x" when it is really 2.6.
export const MONTHLY_MINUTES_MULTIPLE = Math.round(
  (FAIR_USE.monthly.minutes / FAIR_USE.weekly.minutes) * 10
) / 10;

// English-language display strings built from the numbers above, so
// every page renders the identical sentence rather than each hand-typing
// its own phrasing of the same facts.
export const PRICING_TEASER_EN = `Free ${TRIAL.minutes}-minute trial, then ฿${PRICING.weekly.thb} for ${PRICING.weekly.days} days or ฿${PRICING.monthly.thb} for ${PRICING.monthly.days} days.`;
export const PRICING_TEASER_TH = `ทดลองฟรี ${TRIAL.minutes} นาที จากนั้น ฿${PRICING.weekly.thb} ใช้ได้ ${PRICING.weekly.days} วัน หรือ ฿${PRICING.monthly.thb} ใช้ได้ ${PRICING.monthly.days} วัน`;

// Kept under 160 characters so Google does not truncate them in results.
//
// The PRICING pair was over that limit anyway — 193 characters, cut
// mid-sentence in exactly the way the note warns about — because the rule
// was written for the landing description and never re-applied when the
// pricing one grew. Both are now inside it. The
// longer version (213) was cut mid-sentence, losing the trial offer, which is
// the part most likely to earn the click. Site audit M2, 27 Aug 2026.
// 19 Dec 2026 (SEO check): the landing one was 145, short of the 150-160
// that fills the snippet. Now leads with the search phrase ("practice
// speaking English and Thai") and says "virtual", as the hero does. 156.
export const LANDING_DESCRIPTION_EN = `Practice speaking English and Thai out loud with LEXIS, a virtual conversation partner that gently fixes your grammar as you go. Free ${TRIAL.minutes}-min trial, no card.`;
export const PRICING_DESCRIPTION_EN = `Free ${TRIAL.minutes}-minute trial, then a one-off ฿${PRICING.weekly.thb} ${PRICING.weekly.days}-day or ฿${PRICING.monthly.thb} ${PRICING.monthly.days}-day pass for voice practice in English or Thai. Card or PromptPay, ${VAT.registered ? '' : 'no VAT, '}nothing auto-renews.`;

// Thai-language versions of the two page descriptions above, for the /th
// and /th/pricing routes' own <meta name="description"> and og:description
// (Stage 4 of the remediation brief — real /th pages, not the page's copy
// re-served under a Thai URL). Same facts, translated, not a separate set
// of numbers to keep in sync.
export const LANDING_DESCRIPTION_TH = `คู่สนทนาสำหรับฝึกพูดภาษาอังกฤษและภาษาไทย พูดออกเสียงจริง รับคำแนะนำแบบเรียลไทม์อย่างอ่อนโยน ทดลองฟรี ${TRIAL.minutes} นาที ไม่ต้องผูกบัตร`;
export const PRICING_DESCRIPTION_TH = `ทดลองฟรี ${TRIAL.minutes} นาที จากนั้นจ่ายครั้งเดียว ฿${PRICING.weekly.thb} ใช้ได้ ${PRICING.weekly.days} วัน หรือ ฿${PRICING.monthly.thb} ใช้ได้ ${PRICING.monthly.days} วัน ฝึกพูดอังกฤษหรือไทย จ่ายด้วยบัตรหรือพร้อมเพย์ ${VAT.registered ? '' : 'ไม่มี VAT '}ไม่ต่ออายุอัตโนมัติ`;

// FAQ copy — rendered by LandingPage.jsx's <details>/<summary> list and
// mirrored as FAQPage JSON-LD by structuredData.js's buildFaqJsonLd.
// Previously hand-duplicated between those two, which a re-audit flagged
// as a drift risk (mismatched visible text vs structured data is exactly
// what invalidates FAQ rich results) — both now read this array.
//
// Trimmed from six questions to three (19 Aug 2026) — cognitive load on
// a landing page's own conversion, not a content-quality problem with the
// three that got cut. Their content still exists, just not as a separate
// FAQ block each:
//   - "Who is LEXIS for?" — folded into the hero subheadline instead
//     (LandingPage.jsx's heroSub), so it's read on the way in rather than
//     requiring a scroll + click to expand.
//   - "How is this different from a language exchange app?" — condensed
//     into a trust-strip bullet ("No waiting, no scheduling — practice
//     the moment you want to").
//   - "What happens to my voice recording?" — this is a real, detailed
//     answer that deserves more than an FAQ-box sentence; it now lives
//     only in PrivacyPage.jsx's "What happens to your voice" section,
//     which the footer already links to right below this FAQ block.
export const FAQS = {
  en: [
    {
      q: 'What is LEXIS?',
      a: 'LEXIS is a voice-based speaking practice tool for English and Thai. You have a real, spoken conversation with her over your microphone, and she replies in real time, the way a conversation partner would, not a chatbot you type into.'
    },
    {
      q: 'Is LEXIS free to try?',
      a: `Yes. New accounts get a free ${TRIAL.minutes}-minute trial, no card required. After that, a pass is a one-off purchase: ฿${PRICING.weekly.thb} for ${PRICING.weekly.days} days or ฿${PRICING.monthly.thb} for ${PRICING.monthly.days} days. Pay by card or PromptPay. Nothing renews by itself, so you only pay again when you decide to.`
    },
    {
      q: 'Do I need to be fluent to start?',
      a: 'No. LEXIS adjusts to your level as you go, so complete beginners and advanced speakers alike can start practicing with her right away, from wherever you actually are.'
    }
  ],
  // Real Thai translations, not machine-generated placeholders — same
  // three questions as FAQS.en, same facts (TRIAL.minutes/PRICING
  // interpolated the same way), written for the /th and /th/pricing
  // routes (Stage 4). Kept exactly parallel in length/order to FAQS.en so
  // buildFaqJsonLd's structured data and the visible <details> list never
  // drift between languages the way the old hand-duplicated copy did.
  th: [
    {
      q: 'LEXIS คืออะไร',
      a: 'LEXIS คือเครื่องมือฝึกพูดด้วยเสียงสำหรับภาษาอังกฤษและภาษาไทย คุณจะได้สนทนาจริงผ่านไมโครโฟน และ LEXIS จะตอบกลับแบบเรียลไทม์เหมือนคู่สนทนาจริง ๆ ไม่ใช่แชทบอทที่ต้องพิมพ์คุย'
    },
    {
      q: 'ทดลองใช้ LEXIS ฟรีได้ไหม',
      a: `ได้ บัญชีใหม่ทุกบัญชีจะได้ทดลองใช้ฟรี ${TRIAL.minutes} นาที ไม่ต้องผูกบัตร หลังจากนั้นเป็นการจ่ายครั้งเดียว ฿${PRICING.weekly.thb} ใช้ได้ ${PRICING.weekly.days} วัน หรือ ฿${PRICING.monthly.thb} ใช้ได้ ${PRICING.monthly.days} วัน จ่ายด้วยบัตรหรือพร้อมเพย์ ไม่มีการต่ออายุอัตโนมัติ คุณจ่ายอีกครั้งเมื่อคุณต้องการเท่านั้น`
    },
    {
      q: 'ต้องพูดคล่องก่อนถึงจะเริ่มได้ไหม',
      a: 'ไม่ต้อง LEXIS จะปรับให้เหมาะกับระดับของคุณไปเรื่อย ๆ ทั้งมือใหม่และคนที่พูดเก่งอยู่แล้วก็ใช้ได้ เริ่มจากจุดที่คุณอยู่จริง ๆ'
    }
  ]
};
