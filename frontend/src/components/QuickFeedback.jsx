// frontend/src/components/QuickFeedback.jsx
//
// One multiple-choice question with an optional comment box. Added 19 Dec
// 2026 when the owner asked for a research synthesis and there was nothing
// to synthesise: no feedback table, no form, five practice sessions ever,
// and 317 pageviews in 90 days ending in 2 sign-ups with no way to ask why.
//
// Shown in two places, the two moments someone has just decided something:
//   session_end      FeedbackStage.jsx, under the practice report
//   checkout_cancel  PricingPage.jsx, when Stripe sends them back unpaid
//
// Answers are a `feedback_given` analytics event, not a new table: the
// backend checks `where` and `reason` against FEEDBACK_REASONS in
// backend/app.mjs and caps the note at 280 characters. Add an answer on
// both sides or it is dropped. docs/feedback-report.sql reads them.
//
// Passive on purpose: no modal, no timer, nothing to dismiss. A prompt
// that blocks the page would cost more of the tiny traffic than it learns.
import React, { useState } from 'react';
import { trackEvent } from '../lib/analytics';

const QUESTIONS = {
  session_end: {
    en: {
      question: 'How was that practice?',
      options: [
        ['helpful', 'Helpful'],
        ['too_hard', 'Too hard'],
        ['too_easy', 'Too easy'],
        ['misheard', "LEXIS didn't understand me"],
        ['tech', 'Sound or connection problem']
      ]
    },
    th: {
      question: 'ฝึกครั้งนี้เป็นยังไงบ้าง',
      options: [
        ['helpful', 'ได้ประโยชน์'],
        ['too_hard', 'ยากเกินไป'],
        ['too_easy', 'ง่ายเกินไป'],
        ['misheard', 'LEXIS ฟังฉันไม่เข้าใจ'],
        ['tech', 'มีปัญหาเสียงหรือการเชื่อมต่อ']
      ]
    }
  },
  checkout_cancel: {
    en: {
      question: 'What stopped you today?',
      options: [
        ['price', "It's too expensive for me"],
        ['try_first', 'I want to try it free first'],
        ['payment', "Payment didn't work, or my method wasn't there"],
        ['unsure', "Not sure it's for me"],
        ['later', 'Just looking for now']
      ]
    },
    th: {
      question: 'อะไรทำให้คุณยังไม่ซื้อวันนี้',
      options: [
        ['price', 'ราคาสูงไปสำหรับฉัน'],
        ['try_first', 'อยากลองฟรีก่อน'],
        ['payment', 'ชำระเงินไม่ได้ หรือไม่มีวิธีที่ฉันใช้'],
        ['unsure', 'ไม่แน่ใจว่าเหมาะกับฉัน'],
        ['later', 'แค่ดูไว้ก่อน']
      ]
    }
  }
};

const CHROME = {
  en: {
    notePlaceholder: 'Anything else? (optional)',
    noteHint: "Please don't include personal details.",
    send: 'Send',
    thanks: 'Thank you. This helps us make LEXIS better.'
  },
  th: {
    notePlaceholder: 'อยากบอกอะไรเพิ่มไหม (ไม่บังคับ)',
    noteHint: 'ไม่ต้องใส่ข้อมูลส่วนตัว',
    send: 'ส่ง',
    thanks: 'ขอบคุณค่ะ คำตอบของคุณช่วยให้ LEXIS ดีขึ้น'
  }
};

export default function QuickFeedback({ where, lang = 'en', className = '' }) {
  const ui = lang === 'th' ? 'th' : 'en';
  const q = QUESTIONS[where]?.[ui];
  const t = CHROME[ui];
  const [reason, setReason] = useState(null);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  if (!q) return null;

  if (sent) {
    return <p className={`text-sm text-lexis-ink/70 ${className}`} role="status">{t.thanks}</p>;
  }

  function send() {
    trackEvent('feedback_given', {
      lang: ui,
      metadata: { where, reason: reason || '', note: note.trim() }
    });
    setSent(true);
  }

  return (
    <section className={className} aria-label={q.question}>
      <h2 className="font-display font-semibold text-lg text-lexis-ink">{q.question}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {q.options.map(([code, label]) => (
          <button
            key={code}
            type="button"
            onClick={() => setReason(code)}
            aria-pressed={reason === code}
            className={`min-h-[44px] px-4 rounded-full border text-sm transition-colors ${
              reason === code
                ? 'bg-lexis-ink text-white border-lexis-ink'
                : 'bg-white text-lexis-ink border-lexis-ink/20 hover:border-lexis-ink/50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {reason && (
        <div className="mt-3">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={280}
            rows={2}
            placeholder={t.notePlaceholder}
            aria-label={t.notePlaceholder}
            className="w-full rounded-xl border border-lexis-ink/20 bg-white p-3 text-sm text-lexis-ink placeholder:text-lexis-ink/50 focus:outline-none focus:border-teal-600"
          />
          <div className="mt-2 flex items-center justify-between gap-3">
            <span className="text-xs text-lexis-ink/60">{t.noteHint}</span>
            <button
              type="button"
              onClick={send}
              className="min-h-[44px] px-5 rounded-full bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors"
            >
              {t.send}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
