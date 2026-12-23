// frontend/src/pages/InterviewEnglishPage.jsx
//
// First of the "practice/" pages — long-tail, search-intent-specific
// landing pages that point at the same real product and the same signup
// flow as the homepage, just angled at one concrete use case instead of
// the general pitch. This one: job-interview practice. Not a new feature
// — the 'work' curriculum topic (TopicStage.jsx / backend/app.mjs's
// TOPIC_PROMPTS.work) already explicitly includes "job interviews" today,
// so every claim here describes something the product actually does, not
// something built to justify the page. See PARTNER-CODES.md's sibling
// growth work from the same day for the reasoning behind starting with
// one real page instead of a batch of thin ones.
//
// /th/practice/interview-english added 22 Aug 2026, direct request
// ("there shoukd be a language toggle on each page too"): same lang-prop
// pattern as LandingPage.jsx/PricingPage.jsx (Stage 4) — a real,
// indexable /th route, not a client-side toggle. PRACTICE_PROMPTS stay in
// English on both language versions deliberately: they're the literal
// English sentences a student practices saying, not page chrome.
import React, { useMemo } from 'react';
import { Mic, MessageSquare, TrendingUp } from 'lucide-react';
import { useSeo } from '../lib/useSeo';
import { SITE_URL, buildBreadcrumbJsonLd, buildInterviewFaqJsonLd } from '../data/structuredData';
import { TRIAL } from '../content/facts';
import AppLink from '../components/AppLink';
import SiteHeader from '../components/SiteHeader';

const PRACTICE_PROMPTS = [
  '"Tell me about yourself."',
  '"What are your strengths and weaknesses?"',
  '"Why do you want to work here?"',
  '"Describe a time you solved a difficult problem."',
  '"Do you have any questions for me?"'
];

// Questions with sample answers (23 Dec 2026). Semrush showed the Thai page
// ranking 15th for "บท สัมภาษณ์ งาน ภาษา อังกฤษ ถาม ตอบ" (interview English
// questions and answers) while the page listed questions but answered none,
// so the people searching for answers got none. Each entry is a real,
// industry-agnostic interview question, a short sample answer written to be
// adapted ([brackets] are the parts to fill in), and one tip. Questions and
// answers stay in English on both versions for the same reason as
// PRACTICE_PROMPTS: they are what the student says. Nothing here promises
// a job or a result; it is practice material.
const QA = [
  {
    q: 'Tell me about yourself.',
    th: 'ช่วยแนะนำตัวเองหน่อย',
    a: "I'm a [your job] with [number] years of experience in [your field]. In my current job, I [one thing you achieved]. I'm looking for a role where I can [what you want to do next], which is why this position interests me.",
    tip: { en: 'Answer in three parts: what you do now, one achievement, and why this job. Skip your whole life story.', th: 'ตอบเป็น 3 ส่วน: ตอนนี้ทำงานอะไร ผลงานหนึ่งอย่าง และทำไมสนใจงานนี้ ไม่ต้องเล่าประวัติทั้งหมด' }
  },
  {
    q: 'What are your strengths?',
    th: 'จุดแข็งของคุณคืออะไร',
    a: "I'm very organised. In my last job I managed the schedule for a team of ten, and we didn't miss a deadline all year.",
    tip: { en: 'Name one strength, then give a real example straight away. The example matters more than the adjective.', th: 'บอกจุดแข็งหนึ่งอย่าง แล้วยกตัวอย่างจริงทันที ตัวอย่างสำคัญกว่าคำคุณศัพท์' }
  },
  {
    q: 'What is your greatest weakness?',
    th: 'จุดอ่อนที่สุดของคุณคืออะไร',
    a: "I used to find speaking in meetings difficult, so I started volunteering to present our weekly updates. It's much easier for me now.",
    tip: { en: "Pick a real weakness that isn't central to the job, and say what you're doing about it.", th: 'เลือกจุดอ่อนจริงที่ไม่ใช่หัวใจของงานนี้ แล้วเล่าว่ากำลังปรับปรุงอย่างไร' }
  },
  {
    q: 'Why do you want to work here?',
    th: 'ทำไมถึงอยากทำงานที่นี่',
    a: "I like that your company [one specific thing you learned about them]. I'd like to bring my experience in [your skill] to a team that's doing that.",
    tip: { en: 'Research the company first and mention one specific thing. A general answer sounds memorised.', th: 'หาข้อมูลบริษัทก่อน แล้วพูดถึงสิ่งที่เจาะจงหนึ่งอย่าง คำตอบกว้าง ๆ ฟังเหมือนท่องมา' }
  },
  {
    q: 'Where do you see yourself in five years?',
    th: 'อีก 5 ปีข้างหน้า คุณเห็นตัวเองเป็นอย่างไร',
    a: "I'd like to have grown into a role with more responsibility, maybe leading a small team, and to keep getting better at [your skill].",
    tip: { en: "Show you want to grow with this job. You don't need to name an exact title.", th: 'แสดงให้เห็นว่าอยากเติบโตไปกับงานนี้ ไม่ต้องระบุตำแหน่งที่แน่นอน' }
  },
  {
    q: 'Tell me about a time you solved a difficult problem.',
    th: 'เล่าถึงครั้งที่คุณแก้ปัญหายาก ๆ ได้',
    a: 'A customer was unhappy because their order was late. I called them, explained what had happened, and arranged express delivery at no extra cost. They ordered from us again the next month.',
    tip: { en: 'Tell it in order: the situation, what you did, and the result. Use the past tense: called, explained, arranged.', th: 'เล่าตามลำดับ: สถานการณ์ สิ่งที่คุณทำ และผลลัพธ์ ใช้กริยาช่องที่ 2 เช่น called, explained, arranged' }
  },
  {
    q: 'Why should we hire you?',
    th: 'ทำไมเราควรจ้างคุณ',
    a: "You need someone who can [the main thing the job ad asks for], and I've done that for [number] years. I also [one extra strength], so I can start helping the team quickly.",
    tip: { en: "Connect what the job ad asks for with something you've really done.", th: 'เชื่อมสิ่งที่ประกาศรับสมัครต้องการ เข้ากับสิ่งที่คุณเคยทำจริง' }
  },
  {
    q: 'Do you have any questions for me?',
    th: 'มีคำถามอะไรอยากถามเราไหม',
    a: 'Yes. What does a typical day look like in this role? And what would success look like after the first three months?',
    tip: { en: 'Always have two questions ready. Saying "No" can sound like you\'re not interested.', th: 'เตรียมคำถามไว้สองข้อเสมอ การตอบว่า No อาจฟังเหมือนไม่สนใจงาน' }
  }
];

const TEXT = {
  en: {
    home: 'Home',
    h1: 'Practice interview English, out loud.',
    intro: "The hardest part of an English job interview usually isn't the vocabulary, it's answering out loud, at speed, without a script in front of you. LEXIS gives you that exact practice: real spoken questions, a real spoken answer, gentle correction on the words and grammar that got in the way.",
    why: 'Why spoken practice, specifically',
    whyBody: "Reading interview questions and typing out answers doesn't train the thing an interview actually tests: thinking and speaking at the same time, in a second language, under a little pressure. LEXIS's Work & Career topic is built around that gap. You talk, LEXIS replies out loud in real time and corrects grammar or word choice gently mid-conversation, the same way a patient interviewer's follow-up question would.",
    kind: "The kind of questions you'll practice",
    kindBody: 'Common, real interview prompts, the ones that come up regardless of industry:',
    qaTitle: 'Common interview questions, with sample answers',
    qaIntro: 'Eight questions that come up in almost every interview. Change the parts in [brackets] to fit you, then say each answer out loud until it feels natural.',
    sample: 'Sample answer',
    tipLabel: 'Tip',
    qaOutro: 'Reading an answer is not the same as saying it under pressure. LEXIS can ask you these questions, and you answer by speaking.',
    after: 'What you get after each session',
    afterBody: "A plain-language summary of what you did well and what to work on next, grounded in what you actually said, not a generic score. Practice again as many times as you want — there's no limit on repeat sessions, only the practice time your pass carries.",
    cta: 'Try LEXIS free',
    trialNote: (minutes) => `Free ${minutes}-minute trial. No card required.`,
    footerPricing: 'View pricing'
  },
  th: {
    home: 'หน้าแรก',
    h1: 'ฝึกพูดภาษาอังกฤษสำหรับสัมภาษณ์งาน',
    intro: 'ส่วนที่ยากที่สุดของการสัมภาษณ์งานเป็นภาษาอังกฤษมักไม่ใช่คำศัพท์ แต่คือการตอบด้วยเสียงจริง ทันที โดยไม่มีสคริปต์ให้อ่าน LEXIS ให้คุณฝึกแบบนั้นจริง ๆ คำถามจริงเป็นเสียงพูด คำตอบจริงเป็นเสียงพูด แก้ไขคำและไวยากรณ์ที่ติดขัดอย่างอ่อนโยน',
    why: 'ทำไมต้องฝึกพูดโดยเฉพาะ',
    whyBody: 'การอ่านคำถามสัมภาษณ์แล้วพิมพ์คำตอบไม่ได้ฝึกสิ่งที่การสัมภาษณ์จริงต้องใช้ คือคิดและพูดพร้อมกัน เป็นภาษาที่สอง ภายใต้ความกดดันเล็กน้อย หัวข้อ Work & Career ของ LEXIS สร้างมาเพื่อช่องว่างนี้โดยเฉพาะ คุณพูด LEXIS ตอบกลับด้วยเสียงจริงแบบเรียลไทม์ และช่วยแก้ไขไวยากรณ์หรือคำศัพท์อย่างอ่อนโยนระหว่างสนทนา เหมือนคำถามต่อเนื่องจากผู้สัมภาษณ์ใจดี',
    kind: 'คำถามแบบที่จะได้ฝึก',
    kindBody: 'คำถามสัมภาษณ์จริงที่เจอบ่อย ไม่ว่าจะสายงานไหนก็เจอได้:',
    qaTitle: 'คำถามสัมภาษณ์งานภาษาอังกฤษที่เจอบ่อย พร้อมตัวอย่างคำตอบ',
    qaIntro: '8 คำถามที่เจอแทบทุกการสัมภาษณ์ เปลี่ยนส่วนที่อยู่ใน [วงเล็บ] ให้ตรงกับตัวคุณ แล้วลองพูดคำตอบออกเสียงจนรู้สึกเป็นธรรมชาติ',
    sample: 'ตัวอย่างคำตอบ',
    tipLabel: 'เคล็ดลับ',
    qaOutro: 'อ่านคำตอบได้ ไม่ได้แปลว่าจะพูดได้ตอนตื่นเต้น LEXIS ถามคำถามเหล่านี้กับคุณได้ แล้วคุณตอบด้วยการพูดจริง',
    after: 'สิ่งที่ได้หลังจบแต่ละเซสชัน',
    afterBody: 'สรุปผลแบบเข้าใจง่ายว่าทำได้ดีตรงไหนและควรฝึกอะไรต่อ อ้างอิงจากสิ่งที่คุณพูดจริง ไม่ใช่คะแนนทั่วไป ฝึกซ้ำได้ไม่จำกัดจำนวนครั้ง จำกัดเพียงเวลาฝึกที่แพ็กเกจของคุณมี',
    cta: 'ลองคุยกับ LEXIS ฟรี',
    trialNote: (minutes) => `ทดลองใช้ฟรี ${minutes} นาที ไม่ต้องผูกบัตร`,
    footerPricing: 'ดูราคา'
  }
};

export default function InterviewEnglishPage({ navigateTo, lang = 'en' }) {
  const enUrl = `${SITE_URL}/practice/interview-english`;
  const thUrl = `${SITE_URL}/th/practice/interview-english`;
  const pageUrl = lang === 'th' ? thUrl : enUrl;
  const t = TEXT[lang];

  const faqJsonLd = useMemo(() => buildInterviewFaqJsonLd(lang), [lang]);
  const breadcrumbJsonLd = useMemo(
    () => buildBreadcrumbJsonLd(lang === 'th' ? 'ฝึกภาษาอังกฤษสัมภาษณ์งาน' : 'Interview English Practice', pageUrl, lang),
    [lang, pageUrl]
  );

  useSeo({
    title: lang === 'th'
      ? 'คำถามสัมภาษณ์งานภาษาอังกฤษ พร้อมตัวอย่างคำตอบ | LEXIS'
      : 'English Job Interview Questions and Sample Answers | LEXIS',
    description: lang === 'th'
      ? `8 คำถามสัมภาษณ์งานภาษาอังกฤษที่เจอบ่อย พร้อมตัวอย่างคำตอบและเคล็ดลับ แล้วฝึกตอบด้วยเสียงพูดกับ LEXIS ทดลองใช้ฟรี ${TRIAL.minutes} นาที ไม่ต้องผูกบัตร`
      : `8 common English job interview questions with sample answers and tips, then practise answering out loud with LEXIS. Free ${TRIAL.minutes}-minute trial, no card required.`,
    canonical: pageUrl,
    htmlLang: lang,
    hreflang: [
      { hrefLang: 'en', href: enUrl },
      { hrefLang: 'th', href: thUrl },
      { hrefLang: 'x-default', href: enUrl }
    ],
    jsonLd: { 'jsonld-faq': faqJsonLd, 'jsonld-breadcrumb': breadcrumbJsonLd }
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
              <MessageSquare className="w-4 h-4 text-teal-600" aria-hidden="true" />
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
            <h2 className="font-display font-semibold text-lg text-lexis-ink pt-2">{t.qaTitle}</h2>
            <p className="mt-2">{t.qaIntro}</p>
            <ol className="mt-4 divide-y divide-lexis-ink/10 border-y border-lexis-ink/10">
              {QA.map((item, i) => (
                <li key={item.q} className="py-5">
                  <h3 className="font-semibold text-base text-lexis-ink">
                    <span className="text-teal-700 mr-2">{i + 1}.</span>
                    <span lang="en">&ldquo;{item.q}&rdquo;</span>
                  </h3>
                  {lang === 'th' && <p className="mt-1 text-lexis-ink/70" lang="th">{item.th}</p>}
                  <p className="mt-3"><span className="font-semibold text-lexis-ink">{t.sample}: </span><span lang="en">{item.a}</span></p>
                  <p className="mt-2 pl-3 border-l-2 border-teal-600/60 text-lexis-ink/75"><span className="font-semibold">{t.tipLabel}: </span>{item.tip[lang]}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4">{t.qaOutro}</p>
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
