import React, { useMemo, useRef, useState } from 'react';
import { ShieldCheck, Globe, ArrowRight, ChevronDown, Play, Mic } from 'lucide-react';
import LexisMark from '../components/LexisMark';
import HeroLiveDemo from '../components/HeroLiveDemo';
import HeroVideo from '../components/HeroVideo';
import { buildFaqJsonLd, SITE_URL } from '../data/structuredData';
import { useSeo } from '../lib/useSeo';
import { FAQS, LANDING_DESCRIPTION_EN, LANDING_DESCRIPTION_TH, PRICING, PRICING_TEASER_EN, PRICING_TEASER_TH, SPONSOR_ADDON_THB } from '../content/facts';
import AppLink from '../components/AppLink';
import { useRevealOnScroll } from '../lib/useRevealOnScroll';

// THE 19 DEC 2026 REDESIGN
//
// The owner called the page "very generic AI slop" and picked, from four
// rendered directions on a design canvas, "a mix leaning towards C (quiet
// and direct)", with the intro video kept inside a teal circle and "must
// emphasise on the community driven part". So, top to bottom:
//
//   1. A dark, centred hero: her video in a ring, one headline, one line,
//      the direction toggle, one button, the price line, and a line that
//      points at the Community. (C)
//   2. LEXIS Community, straight after, at full width and the page's
//      largest type after the hero. It already moved up to second place on
//      23 Sep ("a huge main factor"); this time it also gets a header link,
//      a hero line, and its three facts stated as facts.
//   3. "She fixes it. You keep talking." beside HeroLiveDemo, the real live
//      screen, as the proof of what she does. (A's idea, with the real
//      component instead of a mock transcript.)
//   4. Real situations as a numbered list, each linking to its /practice
//      page, English with the Thai label beside it. (B)
//   5. Prices in one line, the FAQ, the footer. (C)
//
// Removed, and why, so they don't drift back:
//   - The pill badges, the amber gradient on "LEXIS" in the H1 and the hero
//     glow: the specific things that read as template.
//   - "How it works" 1-2-3 with an icon per step, the four-item trust strip
//     and the "Meet LEXIS" spec list: three sections saying the same thing
//     in the shape every startup page uses. The demo section says it by
//     showing it.
//   - The closing CTA band: the pricing section now ends on the same button.
//
// Kept on purpose: "virtual" beside the video (see HeroVideo.jsx; a
// photorealistic face speaking in first person must never read as a person
// you are booking), no outcome promises, prices only from facts.js, the
// direction toggle and its storage key, the FAQ as <details> mirrored in
// JSON-LD, the footer's practice-topic links, one content edge (max-w-6xl).

// Same key LexisApp.jsx reads on session start ('en' = practicing English,
// 'th' = practicing Thai). Setting it here before navigating to /app means
// the direction picked on the landing page is what the first session
// actually uses, without needing a query param or extra plumbing.
const TARGET_LANGUAGE_STORAGE_KEY = 'lexis_target_language';

// Sitewide strings keyed by the language the page is DISPLAYED in.
const CHROME = {
  en: {
    pricing: 'Pricing',
    community: 'Community',
    getStarted: 'Get started',
    heroSub: 'A virtual speaking partner you talk to out loud. She answers straight away and gently fixes your grammar as you go.',
    heroCommunity: `Add ฿${SPONSOR_ADDON_THB} to any pass to help fund speaking practice for Thai students who can’t afford it.`,
    heroCommunityLink: 'How LEXIS Community works',
    communityBadge: 'LEXIS Community',
    communityHeading: 'Your practice can open someone else’s door.',
    communityBody: `LEXIS Community is our pay-it-forward fund. Add ฿${SPONSOR_ADDON_THB} to any pass at checkout and it goes into one shared pool that will fund free and discounted speaking practice for Thai students who couldn’t otherwise afford it.`,
    communityFacts: [
      [`฿${SPONSOR_ADDON_THB}`, 'added to any pass at checkout'],
      ['One pool', 'shared, with no admin fee taken off the top'],
      ['100 sponsors', 'our first goal. We’re not there yet.']
    ],
    communityCta: 'Watch LEXIS explain it',
    communitySponsor: 'Sponsor when you buy a pass',
    demoHeading: 'She fixes it. You keep talking.',
    demoBody: 'When you make a mistake, LEXIS says the right version back to you and carries on. You hear it, you use it, and the conversation never stops.',
    heroDemoCaption: 'What a real LEXIS session looks like',
    situationsHeading: 'Practise before the real thing',
    situationsSub: 'ซ้อมก่อนเจอของจริง',
    situations: [
      ['/practice/everyday-english', 'At 7-Eleven', 'ที่เซเว่น', '“Where’s the sunscreen?”'],
      ['/practice/hospitality-english', 'With a guest at work', 'ที่ทำงาน', '“Could I get a late check-out?”'],
      ['/practice/interview-english', 'At a job interview', 'สัมภาษณ์งาน', '“Tell me about yourself.”'],
      ['/practice/travel-english', 'On a trip', 'ตอนเที่ยว', '“Is this the train to the airport?”']
    ],
    priceLine: (w, m) => `฿${w} for ${PRICING.weekly.days} days. ฿${m} for ${PRICING.monthly.days} days.`,
    priceSub: 'Pay once with PromptPay or card. Nothing renews automatically.',
    viewPricing: 'See full pricing',
    faqHeading: 'Questions',
    footerTrust: 'Private & secure • Payments handled by Stripe',
    privacy: 'Privacy',
    terms: 'Terms',
    refunds: 'Refunds',
    learnEnglish: 'Learn English',
    learnThai: 'Learn Thai',
    practiceLabel: 'Practice',
    practiceTopics: [
      ['/practice/interview-english', 'Interview English'],
      ['/practice/everyday-english', 'Everyday English'],
      ['/practice/travel-english', 'Travel English'],
      ['/practice/business-english', 'Business English'],
      ['/practice/hospitality-english', 'Hotel & Hospitality English']
    ]
  },
  th: {
    pricing: 'ราคา',
    community: 'Community',
    getStarted: 'เริ่มเลย',
    heroSub: 'คู่ฝึกพูดเสมือนที่คุณคุยด้วยเสียงจริง เธอตอบทันที และช่วยแก้ไวยากรณ์ให้อย่างอ่อนโยนระหว่างคุย',
    heroCommunity: `เพิ่ม ฿${SPONSOR_ADDON_THB} ตอนซื้อแพ็กเกจใดก็ได้ เพื่อช่วยสนับสนุนการฝึกพูดให้นักเรียนไทยที่ไม่มีโอกาสเข้าถึง`,
    heroCommunityLink: 'LEXIS Community ทำงานอย่างไร',
    communityBadge: 'LEXIS Community',
    communityHeading: 'การฝึกของคุณเปิดประตูให้คนอื่นได้',
    communityBody: `LEXIS Community คือกองทุนส่งต่อโอกาสของเรา เพิ่ม ฿${SPONSOR_ADDON_THB} ตอนชำระเงินค่าแพ็กเกจใดก็ได้ เงินจะเข้ากองทุนเดียวกัน เพื่อสนับสนุนการฝึกพูดฟรีและลดราคาสำหรับนักเรียนไทยที่ไม่มีโอกาสเข้าถึง`,
    communityFacts: [
      [`฿${SPONSOR_ADDON_THB}`, 'เพิ่มได้กับทุกแพ็กเกจตอนชำระเงิน'],
      ['กองทุนเดียว', 'ใช้ร่วมกัน ไม่มีการหักค่าดำเนินการ'],
      ['100 คน', 'เป้าหมายแรกของเรา ตอนนี้ยังไปไม่ถึง']
    ],
    communityCta: 'ดู LEXIS อธิบาย',
    communitySponsor: 'ร่วมสนับสนุนตอนซื้อแพ็กเกจ',
    demoHeading: 'เธอช่วยแก้ คุณคุยต่อได้เลย',
    demoBody: 'เมื่อคุณพูดผิด LEXIS จะพูดประโยคที่ถูกให้ฟังแล้วคุยต่อ คุณได้ยิน ได้ลองใช้ และบทสนทนาไม่สะดุด',
    heroDemoCaption: 'ตัวอย่างบทสนทนาจริงกับ LEXIS',
    situationsHeading: 'ซ้อมก่อนเจอของจริง',
    situationsSub: 'Practise before the real thing',
    situations: [
      ['/th/practice/everyday-english', 'ที่เซเว่น', 'At 7-Eleven', '“Where’s the sunscreen?”'],
      ['/th/practice/hospitality-english', 'กับแขกที่ทำงาน', 'With a guest at work', '“Could I get a late check-out?”'],
      ['/th/practice/interview-english', 'สัมภาษณ์งาน', 'At a job interview', '“Tell me about yourself.”'],
      ['/th/practice/travel-english', 'ตอนเที่ยว', 'On a trip', '“Is this the train to the airport?”']
    ],
    priceLine: (w, m) => `฿${w} ใช้ได้ ${PRICING.weekly.days} วัน ฿${m} ใช้ได้ ${PRICING.monthly.days} วัน`,
    priceSub: 'จ่ายครั้งเดียวด้วยพร้อมเพย์หรือบัตร ไม่ต่ออายุอัตโนมัติ',
    viewPricing: 'ดูแพ็กเกจทั้งหมด',
    faqHeading: 'คำถามที่พบบ่อย',
    footerTrust: 'ปลอดภัยและเป็นส่วนตัว • ชำระเงินผ่าน Stripe',
    privacy: 'นโยบายความเป็นส่วนตัว',
    terms: 'ข้อกำหนดการใช้งาน',
    refunds: 'การคืนเงิน',
    learnEnglish: 'เรียนภาษาอังกฤษ',
    learnThai: 'เรียนภาษาไทย',
    practiceLabel: 'ฝึกพูด',
    practiceTopics: [
      ['/th/practice/interview-english', 'สัมภาษณ์งาน'],
      ['/th/practice/everyday-english', 'ชีวิตประจำวัน'],
      ['/th/practice/travel-english', 'การเดินทาง'],
      ['/th/practice/business-english', 'การทำงาน'],
      ['/th/practice/hospitality-english', 'งานโรงแรมและบริการ']
    ]
  }
};

// Hero copy by [direction][display language]. Direction is which language
// the visitor is learning; display is which language the page is shown in.
// The H1 introduces her (23 Sep, owner: "hype her up"); still no outcome
// promise, no usage claim, no "unlimited", no pronunciation claim (LEXIS is
// told not to correct accent: app.mjs). Trial and price come from facts.js
// via pricingTeaser, never typed here.
const HERO = {
  en: {
    en: { heroTitle: 'Meet LEXIS, your English speaking partner', cta: 'Start talking free', pricingTeaser: PRICING_TEASER_EN },
    th: { heroTitle: 'รู้จัก LEXIS คู่ฝึกพูดภาษาอังกฤษของคุณ', cta: 'เริ่มคุยฟรี', pricingTeaser: PRICING_TEASER_TH }
  },
  th: {
    en: { heroTitle: 'Meet LEXIS, your Thai speaking partner', cta: 'Start talking free', pricingTeaser: PRICING_TEASER_EN },
    th: { heroTitle: 'รู้จัก LEXIS คู่ฝึกพูดภาษาไทยของคุณ', cta: 'เริ่มคุยฟรี', pricingTeaser: PRICING_TEASER_TH }
  }
};

export default function LandingPage({ navigateTo, lang = 'en' }) {
  // Display language is the route ('/' = en, '/th' = th), so each language
  // has a real, indexable URL; the toggle below navigates.
  const c = CHROME[lang];
  const [direction, setDirection] = useState(() => {
    try {
      return localStorage.getItem(TARGET_LANGUAGE_STORAGE_KEY) === 'th' ? 'th' : 'en';
    } catch {
      return 'en'; // localStorage can throw in some privacy modes — default, don't crash the page.
    }
  });

  const selectDirection = (dir) => {
    setDirection(dir);
    try {
      localStorage.setItem(TARGET_LANGUAGE_STORAGE_KEY, dir);
    } catch {
      // Privacy-mode localStorage throw — the choice just won't persist across visits.
    }
  };

  const goPractice = () => navigateTo('/app');

  const t = HERO[direction][lang];
  const enUrl = `${SITE_URL}/`;
  const thUrl = `${SITE_URL}/th`;
  const communityPath = lang === 'th' ? '/th/community' : '/community';
  const pricingPath = lang === 'th' ? '/th/pricing' : '/pricing';

  // FAQ JSON-LD mirrors whichever language's FAQ is visible below.
  const faqJsonLd = useMemo(() => buildFaqJsonLd(lang), [lang]);

  // Descriptive-first, brand-last (21 Aug re-audit L9): nobody searches
  // "LEXIS" yet; they search what LEXIS does.
  useSeo({
    title: lang === 'th' ? 'ฝึกพูดภาษาอังกฤษและภาษาไทยออกเสียงจริง | LEXIS' : 'Practice Speaking English & Thai Out Loud | LEXIS',
    description: lang === 'th' ? LANDING_DESCRIPTION_TH : LANDING_DESCRIPTION_EN,
    canonical: lang === 'th' ? thUrl : enUrl,
    htmlLang: lang,
    hreflang: [
      { hrefLang: 'en', href: enUrl },
      { hrefLang: 'th', href: thUrl },
      { hrefLang: 'x-default', href: enUrl }
    ],
    jsonLd: { 'jsonld-faq': faqJsonLd }
  });

  // Below-the-fold sections carry data-reveal (useRevealOnScroll.js has the
  // prerender and no-flicker constraints). The hero does not.
  const pageRef = useRef(null);
  useRevealOnScroll(pageRef);

  const primaryButton = 'px-8 py-4 bg-lexis-action hover:bg-lexis-action-dark active:translate-y-0 motion-safe:active:scale-[0.97] transition-all duration-200 text-lexis-navy font-display font-semibold text-lg rounded-full inline-flex items-center gap-3 min-h-[44px]';

  return (
    <div ref={pageRef} className="min-h-[100dvh] bg-lexis-canvas text-lexis-ink font-sans">
      {/* 1. Hero: dark, centred, her video in a ring. The header sits on the
          same ink ground so the first screen is one calm piece. */}
      <div className="bg-lexis-ink text-white">
        <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {/* The ink tile on an ink ground: a hairline ring keeps its edge. */}
            <LexisMark className="w-10 h-10 flex-shrink-0 rounded-[24%] ring-1 ring-white/20" />
            <span className="text-lg sm:text-xl font-display font-semibold whitespace-nowrap">LEXIS</span>
          </div>
          {/* Four controls must fit 375px (re-audit: never hide Pricing on
              phones). Community joined them on 19 Dec: on a phone it
              collapses with the language toggle to an icon-width label. */}
          <nav className="flex items-center gap-1 sm:gap-5 flex-shrink-0 text-xs sm:text-sm">
            <AppLink to={communityPath} navigateTo={navigateTo} className="flex items-center min-h-[44px] px-1.5 text-white/85 hover:text-white">
              {c.community}
            </AppLink>
            <AppLink to={pricingPath} navigateTo={navigateTo} className="flex items-center min-h-[44px] px-1.5 text-white/85 hover:text-white">
              {c.pricing}
            </AppLink>
            <AppLink
              to={lang === 'en' ? '/th' : '/'} navigateTo={navigateTo}
              aria-label={lang === 'en' ? 'Switch page language to Thai' : 'Switch page language to English'}
              className="flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-1.5 text-white/85 hover:text-white"
            >
              <Globe className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{lang === 'en' ? 'ไทย' : 'English'}</span>
            </AppLink>
            <button
              onClick={goPractice}
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] bg-lexis-action hover:bg-lexis-action-dark text-lexis-navy font-semibold rounded-full whitespace-nowrap transition-colors"
            >
              {c.getStarted}
            </button>
          </nav>
        </header>

        <section className="w-full max-w-6xl mx-auto px-6 pt-1 pb-20 md:pt-10 md:pb-28 flex flex-col items-center text-center">
          <HeroVideo lang={lang} shape="circle" className="w-44 sm:w-60 md:w-72" />
          <h1 className="mt-3 md:mt-6 font-display font-semibold text-3xl sm:text-4xl md:text-6xl tracking-tight leading-[1.05] text-balance max-w-3xl">
            {t.heroTitle}
          </h1>
          <p className="mt-3 md:mt-5 text-base md:text-xl text-white/80 leading-relaxed max-w-xl">{c.heroSub}</p>

          {/* Which language to practise: sets the persona for the next session. */}
          <div className="mt-5 md:mt-8 inline-flex items-center bg-white/10 rounded-full p-1 text-sm">
            <button
              onClick={() => selectDirection('en')}
              aria-pressed={direction === 'en'}
              className={`px-4 py-2 rounded-full font-semibold transition-colors min-h-[44px] ${direction === 'en' ? 'bg-white text-lexis-ink' : 'text-white/80 hover:text-white'}`}
            >
              {c.learnEnglish}
            </button>
            <button
              onClick={() => selectDirection('th')}
              aria-pressed={direction === 'th'}
              className={`px-4 py-2 rounded-full font-semibold transition-colors min-h-[44px] ${direction === 'th' ? 'bg-white text-lexis-ink' : 'text-white/80 hover:text-white'}`}
            >
              {c.learnThai}
            </button>
          </div>

          <button onClick={goPractice} className={`mt-4 md:mt-6 ${primaryButton}`}>
            <Mic className="w-5 h-5" aria-hidden="true" />
            <span>{t.cta}</span>
          </button>
          <p className="mt-4 text-sm text-white/70">{t.pricingTeaser}</p>

          {/* The Community, from the first screen (owner, 19 Dec: "must
              emphasise on the community driven part"). */}
          <p className="mt-8 max-w-lg text-sm text-white/80 leading-relaxed">
            {c.heroCommunity}{' '}
            <AppLink to={communityPath} navigateTo={navigateTo} className="text-teal-300 hover:text-teal-200 font-semibold underline underline-offset-4 whitespace-nowrap">
              {c.heroCommunityLink}
            </AppLink>
          </p>
        </section>
      </div>

      {/* 2. LEXIS Community. Copy is the Community page's own: its headline,
          its shared-pool mechanics and its public first goal, with "not
          there yet" left in. Partner schools are what the pool WILL fund;
          none exist yet (CommunityPage.jsx). The add-on amount is from
          facts.js, and "any pass" is true: sponsorAdd is independent of
          planTier in /api/stripe/checkout. The poster links to /community
          rather than playing inline: the page already opens with a video. */}
      <section data-reveal className="w-full bg-lexis-canvas">
        <div className="max-w-6xl mx-auto px-6 py-20 md:py-28 grid md:grid-cols-12 gap-10 md:gap-14 items-center">
          <div className="md:col-span-7 order-2 md:order-1">
            <p className="text-sm font-semibold tracking-wide uppercase text-teal-700">{c.communityBadge}</p>
            <h2 className="mt-3 font-display font-semibold text-4xl md:text-6xl leading-[1.05] text-balance">{c.communityHeading}</h2>
            <p className="mt-6 text-lg text-lexis-ink/75 leading-relaxed max-w-2xl">{c.communityBody}</p>
            <dl className="mt-10 grid sm:grid-cols-3 gap-6 sm:gap-8 border-t border-lexis-ink/15 pt-6">
              {c.communityFacts.map(([big, small]) => (
                <div key={big}>
                  <dt className="font-display font-semibold text-3xl text-lexis-ink">{big}</dt>
                  <dd className="mt-1 text-sm text-lexis-ink/70 leading-snug">{small}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
              <AppLink to={communityPath} navigateTo={navigateTo} className="inline-flex items-center gap-2 min-h-[44px] text-teal-700 hover:text-teal-800 font-semibold underline underline-offset-4">
                {c.communityCta}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </AppLink>
              <AppLink to={pricingPath} navigateTo={navigateTo} className="inline-flex items-center gap-2 min-h-[44px] text-lexis-ink/80 hover:text-lexis-ink font-semibold underline underline-offset-4">
                {c.communitySponsor}
              </AppLink>
            </div>
          </div>
          <AppLink
            to={communityPath} navigateTo={navigateTo}
            className="md:col-span-5 order-1 md:order-2 relative block w-52 sm:w-60 md:w-full max-w-[20rem] mx-auto md:ml-auto md:mr-0 aspect-[3/4] rounded-3xl overflow-hidden group"
            aria-label={c.communityCta}
          >
            <picture>
              <source
                type="image/avif"
                srcSet="/marketing/lexis-community-intro-poster-192.avif 192w, /marketing/lexis-community-intro-poster-384.avif 384w, /marketing/lexis-community-intro-poster-768.avif 768w"
                sizes="(min-width: 768px) 320px, 240px"
              />
              <source
                type="image/webp"
                srcSet="/marketing/lexis-community-intro-poster-192.webp 192w, /marketing/lexis-community-intro-poster-384.webp 384w, /marketing/lexis-community-intro-poster-768.webp 768w"
                sizes="(min-width: 768px) 320px, 240px"
              />
              <img
                src="/marketing/lexis-community-intro-poster-384.jpg"
                width="320"
                height="427"
                loading="lazy"
                decoding="async"
                alt=""
                className="w-full h-full object-cover"
              />
            </picture>
            <span className="absolute inset-0 flex items-end justify-center pb-5 bg-gradient-to-t from-lexis-navy/55 via-transparent to-transparent">
              <span className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/95 text-lexis-ink text-xs font-semibold shadow-sm group-hover:-translate-y-0.5 transition-transform">
                <Play className="w-3.5 h-3.5 text-teal-700" fill="currentColor" aria-hidden="true" />
                {c.communityCta}
              </span>
            </span>
          </AppLink>
        </div>
      </section>

      {/* 3. Proof: the real Live Conversation screen (HeroLiveDemo), on the
          navy it is drawn for, beside the one claim it proves. */}
      <section data-reveal className="lexis-night w-full">
        <div className="max-w-6xl mx-auto px-6 py-20 md:py-24 grid md:grid-cols-12 gap-x-12 gap-y-12 items-center">
          <div className="md:col-span-6">
            <h2 className="font-display font-semibold text-3xl md:text-5xl leading-[1.08] text-balance text-white">{c.demoHeading}</h2>
            <p className="mt-6 text-base md:text-lg text-white/75 leading-relaxed max-w-xl">{c.demoBody}</p>
          </div>
          <div className="md:col-span-6 lexis-stage flex justify-center md:justify-end">
            <HeroLiveDemo direction={direction} caption={c.heroDemoCaption} />
          </div>
        </div>
      </section>

      {/* 4. Real situations. A numbered list, not cards (21 Aug re-audit),
          each row a link to its /practice page so the homepage still
          crawls to them. The quoted lines are what a visitor will hear or
          say there; English, because English is what they practise. */}
      <section data-reveal className="w-full max-w-6xl mx-auto px-6 py-20 md:py-24">
        <h2 className="font-display font-semibold text-3xl md:text-5xl leading-[1.08]">{c.situationsHeading}</h2>
        <p className="mt-2 text-lg text-lexis-ink/65">{c.situationsSub}</p>
        <ol className="mt-10 border-b border-lexis-ink/10">
          {c.situations.map(([to, label, other, line], i) => (
            <li key={to} className="border-t border-lexis-ink/10">
              <AppLink to={to} navigateTo={navigateTo} className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-4 py-5 group">
                <span className="font-display font-semibold text-3xl text-teal-700 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <span>
                  <span className="block text-lg md:text-xl font-semibold">
                    {label} <span className="font-normal text-lexis-ink/60">· {other}</span>
                  </span>
                  <span className="block mt-1 text-base text-lexis-ink/70">{line}</span>
                </span>
                <ArrowRight className="w-5 h-5 text-lexis-ink/40 group-hover:text-teal-700 group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
              </AppLink>
            </li>
          ))}
        </ol>
      </section>

      {/* 5. Prices in one line, then the FAQ (<details>, mirrored in
          FAQPage JSON-LD for answer engines). */}
      <section data-reveal className="lexis-band w-full">
        <div className="max-w-6xl mx-auto px-6 py-20 md:py-24">
          <div className="text-center pb-14 border-b border-lexis-ink/10">
            <p className="font-display font-semibold text-3xl md:text-4xl leading-tight text-balance">{c.priceLine(PRICING.weekly.thb, PRICING.monthly.thb)}</p>
            <p className="mt-3 text-base md:text-lg text-lexis-ink/70">{c.priceSub}</p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
              <button onClick={goPractice} className={primaryButton}>
                <Mic className="w-5 h-5" aria-hidden="true" />
                <span>{t.cta}</span>
              </button>
              <AppLink to={pricingPath} navigateTo={navigateTo} className="min-h-[44px] inline-flex items-center text-teal-700 hover:text-teal-800 font-semibold underline underline-offset-4">
                {c.viewPricing}
              </AppLink>
            </div>
          </div>
          <div className="pt-14 max-w-3xl mx-auto">
            <h2 className="font-display font-semibold text-2xl md:text-3xl mb-4">{c.faqHeading}</h2>
            <div className="divide-y divide-lexis-ink/10 border-t border-b border-lexis-ink/10">
              {FAQS[lang].map(({ q, a }) => (
                <details key={q} className="group">
                  <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-semibold text-base text-lexis-ink py-5 px-2 -mx-2 rounded-lg hover:bg-lexis-ink/[0.03] transition-colors">
                    <span>{q}</span>
                    <ChevronDown className="w-4 h-4 text-lexis-ink/35 flex-shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="pb-5 px-2 -mx-2 -mt-1 text-sm md:text-base text-lexis-ink/70 leading-relaxed">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer. The practice-topic row exists because the /practice pages
          were otherwise orphaned for crawlers (25 Sep). Terms/Privacy/
          Refund are English-only for now, so they point at one URL. */}
      <footer className="bg-lexis-navy w-full border-t border-white/10">
        <nav aria-label={c.practiceLabel} className="max-w-6xl mx-auto px-6 pt-10 flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2 text-xs text-white/70">
          <span className="font-medium text-white">{c.practiceLabel}</span>
          {c.practiceTopics.map(([to, label]) => (
            <AppLink key={to} to={to} navigateTo={navigateTo} className="hover:text-white transition-colors">{label}</AppLink>
          ))}
        </nav>
        <div className="max-w-6xl mx-auto px-6 pt-5 pb-10 flex flex-col sm:flex-row items-center justify-between gap-5 text-xs text-white/70">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-teal-300" aria-hidden="true" />
            <span>{c.footerTrust}</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <AppLink to={communityPath} navigateTo={navigateTo} className="hover:text-white transition-colors">{c.community}</AppLink>
            <AppLink to="/privacy" navigateTo={navigateTo} className="hover:text-white transition-colors">{c.privacy}</AppLink>
            <AppLink to="/terms" navigateTo={navigateTo} className="hover:text-white transition-colors">{c.terms}</AppLink>
            <AppLink to="/refund" navigateTo={navigateTo} className="hover:text-white transition-colors">{c.refunds}</AppLink>
            <span>© 2026 LEXIS</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
