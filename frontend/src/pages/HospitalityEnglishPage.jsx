// frontend/src/pages/HospitalityEnglishPage.jsx
//
// Fifth "practice/" page, added 27 Sep 2026 together with the app's
// Hotel & Hospitality topic (TOPIC_CURRICULA.hospitality in
// backend/app.mjs, the card in TopicStage.jsx). The rule these pages follow
// (EverydayEnglishPage.jsx's header) is one honest page per topic the app
// really has, so the topic shipped first and this page describes it.
//
// Who it is for: Thailand's hotel, restaurant and tourism staff, who speak
// English with foreign guests every working day and whom the Travel page
// (the guest's side) does not serve. LEXIS plays the guest; the student
// practises the staff lines. PRACTICE_PROMPTS are staff-side sentences and
// stay in English on both language versions, like the other practice
// pages: they are what the student says, not page chrome.
import React, { useMemo } from 'react';
import { Mic, ConciergeBell, TrendingUp } from 'lucide-react';
import { useSeo } from '../lib/useSeo';
import { SITE_URL, buildBreadcrumbJsonLd, buildTopicFaqJsonLd } from '../data/structuredData';
import { TRIAL } from '../content/facts';
import AppLink from '../components/AppLink';
import SiteHeader from '../components/SiteHeader';

const PRACTICE_PROMPTS = [
  '"Good afternoon, welcome. May I see your passport, please?"',
  '"Your room is on the fifth floor. Breakfast is from six-thirty to ten."',
  '"Are you ready to order, or would you like a few more minutes?"',
  '"I\'m so sorry about that. Let me sort it out for you right away."',
  '"The night market is about ten minutes away. Shall I call you a taxi?"'
];

// What the customer says and what you can answer, in the four jobs the launch
// reels show (brand-kit/social-os/2026-12-week-4/SCHEDULE.md), so someone who
// taps through from a reel finds the line they just watched. Added 30 Dec 2026.
// It sits here rather than on a page of its own because all four are the app's
// one Hotel & Hospitality topic, and these pages are one per real topic. The
// English is identical on both versions; `th` is what the reply means.
const PHRASES = [
  {
    title: { en: 'In a shop', th: 'พนักงานร้านสะดวกซื้อและร้านค้า' },
    lines: [
      { they: "Where's the sunscreen?", you: "It's just over there, by the door.", th: 'อยู่ตรงนั้นเอง ข้างประตู' },
      { they: 'Do you have this in a bigger size?', you: 'Let me check for you.', th: 'ขอเช็กให้นะคะ/ครับ' },
      { they: 'How much is this?', you: "It's eighty-nine baht.", th: '89 บาท' },
      { they: 'Can I pay by card?', you: 'Sorry, cash or QR only.', th: 'ขอโทษด้วย รับเฉพาะเงินสดหรือสแกน QR' }
    ]
  },
  {
    title: { en: 'In a café', th: 'พนักงานร้านกาแฟ' },
    lines: [
      { they: 'Can I get an iced latte, less sweet?', you: 'Sure! For here or to go?', th: 'ได้เลย ทานที่นี่หรือกลับบ้าน' },
      { they: 'Do you have oat milk?', you: "Yes, it's twenty baht extra.", th: 'มี เพิ่ม 20 บาท' },
      { they: "What's good here?", you: 'Our Thai tea is very popular.', th: 'ชาไทยของร้านเราขายดีมาก' },
      { they: "What's the Wi-Fi password?", you: "It's on your receipt.", th: 'อยู่บนใบเสร็จ' }
    ]
  },
  {
    title: { en: 'Driving a passenger', th: 'คนขับแท็กซี่และรถรับส่ง' },
    lines: [
      { they: 'Hi, are you my driver?', you: 'Hi! Going to Silom, right?', th: 'สวัสดี ไปสีลมใช่ไหม' },
      { they: 'How long will it take?', you: 'About thirty minutes. Traffic is heavy.', th: 'ประมาณ 30 นาที รถติด' },
      { they: 'Can you stop here, please?', you: "I can't stop here. Is over there OK?", th: 'จอดตรงนี้ไม่ได้ ตรงโน้นได้ไหม' },
      { they: 'Is this the place?', you: 'Yes, here we are. Have a nice day!', th: 'ใช่ ถึงแล้ว ขอให้เป็นวันที่ดี' }
    ]
  },
  {
    title: { en: 'Giving directions', th: 'บอกทางนักท่องเที่ยว' },
    lines: [
      { they: 'Excuse me, how do I get to the BTS?', you: 'Go straight, then turn left at the corner.', th: 'ตรงไป แล้วเลี้ยวซ้ายตรงหัวมุม' },
      { they: 'Is it far?', you: "No, it's a five-minute walk.", th: 'ไม่ไกล เดิน 5 นาที' },
      { they: 'Where is the toilet?', you: 'Upstairs, on your right.', th: 'ชั้นบน อยู่ทางขวามือ' },
      { they: 'Can you show me on the map?', you: "Sure. We're here, and it's there.", th: 'ได้เลย เราอยู่ตรงนี้ แล้วที่นั่นอยู่ตรงนั้น' }
    ]
  }
];

const TEXT = {
  en: {
    home: 'Home',
    h1: 'Practice hotel and hospitality English, out loud.',
    intro: "At the front desk, the restaurant table or the tour counter, the English comes fast, from a guest you have never met, with a question you didn't expect. LEXIS lets you rehearse your side of that conversation first: she plays the guest, you play the staff, and she corrects you gently as you go.",
    why: 'Why spoken practice, specifically',
    whyBody: "Knowing the phrases for a check-in is not the hard part. The hard part is understanding a guest's accent, a request you didn't plan for, or a complaint, and answering politely on the spot. In the Hotel & Hospitality topic LEXIS takes the guest's role, so what you practise is the listening and the reply, in real time, the way the job actually happens.",
    kind: "The kind of conversation you'll practice",
    kindBody: 'Everyday moments of hotel, restaurant and tourism work, with you on the staff side:',
    phrasesTitle: 'Useful phrases for customer-facing jobs',
    phrasesIntro: 'Short answers to what foreign customers really ask. Read the question, cover the reply, and say it out loud.',
    phrasesOutro: 'In a real shift the question never comes in this order. Ask LEXIS to play the customer, and answer her by speaking.',
    after: 'What you get after each session',
    afterBody: "A plain-language summary of what you did well and what to work on next, grounded in what you actually said, not a generic score. Practice again as many times as you want — there's no limit on repeat sessions, only the practice time your pass carries.",
    cta: 'Try LEXIS free',
    trialNote: (minutes) => `Free ${minutes}-minute trial. No card required.`,
    footerPricing: 'View pricing'
  },
  th: {
    home: 'หน้าแรก',
    h1: 'ฝึกพูดภาษาอังกฤษสำหรับงานโรงแรมและบริการ',
    intro: 'ที่เคาน์เตอร์ต้อนรับ ที่โต๊ะอาหาร หรือที่เคาน์เตอร์ทัวร์ ภาษาอังกฤษมาเร็ว จากแขกที่ไม่เคยเจอ กับคำถามที่ไม่ได้เตรียมไว้ LEXIS ให้คุณซ้อมบทของคุณก่อน เธอรับบทเป็นแขก คุณรับบทเป็นพนักงาน และเธอช่วยแก้ให้อย่างอ่อนโยนระหว่างคุย',
    why: 'ทำไมต้องฝึกพูดโดยเฉพาะ',
    whyBody: 'การรู้ประโยคสำหรับเช็คอินไม่ใช่ส่วนที่ยาก ส่วนที่ยากคือการฟังสำเนียงของแขก คำขอที่ไม่ได้คาดไว้ หรือคำร้องเรียน แล้วตอบอย่างสุภาพได้ทันที ในหัวข้อ Hotel & Hospitality LEXIS รับบทเป็นแขก สิ่งที่คุณได้ฝึกจึงเป็นการฟังและการตอบแบบเรียลไทม์ เหมือนตอนทำงานจริง',
    kind: 'บทสนทนาแบบที่จะได้ฝึก',
    kindBody: 'สถานการณ์ในงานโรงแรม ร้านอาหาร และการท่องเที่ยวที่เจอทุกวัน โดยคุณเป็นฝั่งพนักงาน:',
    phrasesTitle: 'ประโยคภาษาอังกฤษสำหรับงานบริการ พร้อมคำแปล',
    phrasesIntro: 'คำตอบสั้น ๆ สำหรับคำถามที่ลูกค้าต่างชาติถามจริง อ่านคำถาม ปิดคำตอบไว้ แล้วลองพูดออกเสียง',
    phrasesOutro: 'เวลาทำงานจริง ลูกค้าไม่ได้ถามเรียงตามนี้ บอกให้ LEXIS รับบทเป็นลูกค้า แล้วตอบเธอด้วยการพูดจริงได้เลย',
    after: 'สิ่งที่ได้หลังจบแต่ละเซสชัน',
    afterBody: 'สรุปผลแบบเข้าใจง่ายว่าทำได้ดีตรงไหนและควรฝึกอะไรต่อ อ้างอิงจากสิ่งที่คุณพูดจริง ไม่ใช่คะแนนทั่วไป ฝึกซ้ำได้ไม่จำกัดจำนวนครั้ง จำกัดเพียงเวลาฝึกที่แพ็กเกจของคุณมี',
    cta: 'ลองคุยกับ LEXIS ฟรี',
    trialNote: (minutes) => `ทดลองใช้ฟรี ${minutes} นาที ไม่ต้องผูกบัตร`,
    footerPricing: 'ดูราคา'
  }
};

const FAQ = {
  en: [
    {
      q: 'What can I practice on this page?',
      a: 'English for hotel, restaurant and tourism work: welcoming and checking in guests, taking orders, handling requests and complaints politely, and giving recommendations and directions, the same "Hotel & Hospitality" topic available in the app, where LEXIS plays the guest.'
    },
    {
      q: 'Is hospitality English practice free?',
      a: `Yes. LEXIS gives every new user a free ${TRIAL.minutes} minute trial with no card required, which you can use for hospitality practice or any other topic.`
    },
    {
      q: 'Can I practise with a guest who is difficult or has a complaint?',
      a: 'Yes. Complaints and awkward requests are part of the topic, and you can simply ask LEXIS to play an unhappy guest so you can practise staying calm and polite in English.'
    }
  ],
  th: [
    {
      q: 'ฝึกอะไรได้บ้างในหน้านี้',
      a: 'ภาษาอังกฤษสำหรับงานโรงแรม ร้านอาหาร และการท่องเที่ยว เช่น ต้อนรับและเช็คอินแขก รับออเดอร์ รับมือคำขอและคำร้องเรียนอย่างสุภาพ และแนะนำสถานที่หรือบอกทาง หัวข้อเดียวกับ "Hotel & Hospitality" ในแอป ซึ่ง LEXIS รับบทเป็นแขก'
    },
    {
      q: 'ฝึกภาษาอังกฤษสำหรับงานบริการฟรีไหม',
      a: `ฟรีค่ะ ผู้ใช้ใหม่ทุกคนได้ทดลองใช้ฟรี ${TRIAL.minutes} นาที ไม่ต้องผูกบัตร ใช้ฝึกงานบริการหรือหัวข้ออื่นก็ได้`
    },
    {
      q: 'ฝึกรับมือแขกที่ไม่พอใจหรือมีคำร้องเรียนได้ไหม',
      a: 'ได้ค่ะ คำร้องเรียนและคำขอที่ยุ่งยากเป็นส่วนหนึ่งของหัวข้อนี้ และคุณบอกให้ LEXIS รับบทเป็นแขกที่ไม่พอใจได้เลย เพื่อฝึกตอบอย่างใจเย็นและสุภาพเป็นภาษาอังกฤษ'
    }
  ]
};

export default function HospitalityEnglishPage({ navigateTo, lang = 'en' }) {
  const enUrl = `${SITE_URL}/practice/hospitality-english`;
  const thUrl = `${SITE_URL}/th/practice/hospitality-english`;
  const pageUrl = lang === 'th' ? thUrl : enUrl;
  const t = TEXT[lang];

  const faqJsonLd = useMemo(() => buildTopicFaqJsonLd(FAQ[lang]), [lang]);
  const breadcrumbJsonLd = useMemo(
    () => buildBreadcrumbJsonLd(lang === 'th' ? 'ฝึกภาษาอังกฤษสำหรับงานโรงแรมและบริการ' : 'Hospitality English Practice', pageUrl, lang),
    [lang, pageUrl]
  );

  useSeo({
    title: lang === 'th'
      ? 'ประโยคภาษาอังกฤษงานบริการ ร้านกาแฟ โรงแรม แท็กซี่ | LEXIS'
      : 'Hospitality English Phrases & Speaking Practice | LEXIS',
    description: lang === 'th'
      ? `รวมประโยคภาษาอังกฤษสำหรับงานบริการ พร้อมคำแปล ทั้งร้านค้า ร้านกาแฟ โรงแรม แท็กซี่ และบอกทาง แล้วฝึกพูดจริงกับ LEXIS ทดลองใช้ฟรี ${TRIAL.minutes} นาที ไม่ต้องผูกบัตร`
      : `English phrases for shops, cafés, hotels, drivers and giving directions, then practise them out loud with LEXIS as the customer. Free ${TRIAL.minutes}-min trial, no card.`,
    canonical: pageUrl,
    htmlLang: lang,
    hreflang: [
      { hrefLang: 'en', href: enUrl },
      { hrefLang: 'th', href: thUrl },
      { hrefLang: 'x-default', href: enUrl }
    ],
    jsonLd: {
      'jsonld-faq': faqJsonLd,
      'jsonld-breadcrumb': breadcrumbJsonLd
    }
  });

  return (
    <div className="min-h-[100dvh] bg-lexis-canvas text-lexis-ink font-sans flex flex-col">
      <SiteHeader lang={lang} navigateTo={navigateTo} altPath={lang === 'en' ? thUrl.replace(SITE_URL, '') : enUrl.replace(SITE_URL, '')} />

      <section className="flex-1 w-full max-w-3xl mx-auto px-6 py-12">
        <h1 className="font-display font-semibold text-3xl md:text-4xl mb-3 text-lexis-ink leading-tight">
          {t.h1}
        </h1>
        <p className="text-sm md:text-base text-lexis-ink/75 mb-10 leading-relaxed">
          {t.intro}
        </p>

        <div className="space-y-8 text-sm text-lexis-ink/80 leading-relaxed">
          <div>
            <h2 className="font-display font-semibold text-lg text-lexis-ink pt-2 flex items-center gap-2">
              <Mic className="w-4 h-4 text-teal-600" aria-hidden="true" />
              {t.why}
            </h2>
            <p className="mt-2">{t.whyBody}</p>
          </div>

          <div>
            <h2 className="font-display font-semibold text-lg text-lexis-ink pt-2 flex items-center gap-2">
              <ConciergeBell className="w-4 h-4 text-teal-600" aria-hidden="true" />
              {t.kind}
            </h2>
            <p className="mt-2">{t.kindBody}</p>
            <ul className="mt-3 space-y-1.5 list-disc pl-5 marker:text-teal-600">
              {PRACTICE_PROMPTS.map((prompt) => (
                <li key={prompt}>{prompt}</li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-display font-semibold text-lg text-lexis-ink pt-2">{t.phrasesTitle}</h2>
            <p className="mt-2">{t.phrasesIntro}</p>
            {PHRASES.map((group) => (
              <div key={group.title.en} className="mt-6">
                <h3 className="font-semibold text-base text-lexis-ink">{group.title[lang]}</h3>
                <ul className="mt-2 divide-y divide-lexis-ink/10 border-y border-lexis-ink/10">
                  {group.lines.map((line) => (
                    <li key={line.they} className="py-3">
                      <p lang="en" className="text-lexis-ink/75">&ldquo;{line.they}&rdquo;</p>
                      <p lang="en" className="mt-1 font-semibold text-base text-lexis-ink">&ldquo;{line.you}&rdquo;</p>
                      {lang === 'th' && <p className="mt-0.5 text-lexis-ink/75" lang="th">{line.th}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="mt-4">{t.phrasesOutro}</p>
          </div>

          <div>
            <h2 className="font-display font-semibold text-lg text-lexis-ink pt-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-teal-600" aria-hidden="true" />
              {t.after}
            </h2>
            <p className="mt-2">{t.afterBody}</p>
          </div>
        </div>

        <div className="mt-12 text-center">
          <AppLink
            to="/app" navigateTo={navigateTo} className="inline-flex min-h-[44px] items-center gap-2 bg-lexis-action hover:bg-lexis-action-dark text-lexis-navy font-bold text-sm px-8 py-3.5 rounded-xl transition-all"
          >
            <Mic className="w-4 h-4" aria-hidden="true" />
            <span>{t.cta}</span>
          </AppLink>
          <p className="mt-3 text-xs text-lexis-ink/70">
            {t.trialNote(TRIAL.minutes)}
          </p>
        </div>
      </section>

      <footer className="w-full max-w-3xl mx-auto p-6 border-t border-lexis-ink/10 flex items-center justify-between text-xs text-lexis-ink/65">
        <div>© 2026 LEXIS</div>
        <AppLink to={lang === 'th' ? '/th/pricing' : '/pricing'} navigateTo={navigateTo} className="hover:text-lexis-ink transition-colors">
          {t.footerPricing}
        </AppLink>
      </footer>
    </div>
  );
}
