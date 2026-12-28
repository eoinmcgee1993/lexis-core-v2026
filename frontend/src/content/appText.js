// frontend/src/content/appText.js
//
// Every word on /auth and /app, in both languages (24 Dec 2026). One file
// rather than a TEXT object per screen because the errors are raised in
// LexisApp.jsx and shown in WelcomeStage.jsx: errors travel as keys into
// `errors` / `limits`, so switching language on the welcome screen
// re-words a message already showing.
//
// FeedbackStage.jsx keeps its own copy on purpose. It is keyed by what is
// being learned, to match the language the backend writes the report in.
//
// "Pass" is แพ็ก, as on the pricing page. Never "upgrade" or "billing
// period": passes are one payment and do not renew, and there is nothing to
// upgrade from. Minutes come from facts.js or the backend.
import { TRIAL } from './facts.js';

export const AUTH_TEXT = {
  en: {
    home: 'Back to home',
    switchLang: 'ไทย',
    signInTitle: 'Sign in',
    signInSub: 'Welcome back. Carry on practicing with LEXIS.',
    signUpTitle: `Talk to LEXIS free for ${TRIAL.minutes} minutes`,
    signUpSub: 'Create an account to start. No card needed.',
    name: 'Full name',
    email: 'Email',
    password: 'Password',
    passwordHint: 'At least 6 characters',
    age: "I confirm I'm 20 or older, or, if I'm younger, that I have my parent or legal guardian's permission to use LEXIS.",
    signInButton: 'Sign in',
    signUpButton: 'Create account',
    working: 'One moment',
    or: 'or',
    google: 'Continue with Google',
    googleAge: "New here? Continuing with Google confirms you're 20 or older, or have a parent or guardian's permission.",
    toSignUp: "Don't have an account? Sign up",
    toSignIn: 'Already have an account? Sign in',
    checkEmail: "Almost there. Tap the link we emailed you, then sign in. Can't see it? Check your spam folder.",
    errors: {
      already_registered: 'You already have an account with this email. Sign in below.',
      invalid_credentials: "That email and password don't match. Check them and try again.",
      email_not_confirmed: 'Your email isn\'t confirmed yet. Tap the link we emailed you, then sign in.',
      weak_password: 'That password is too easy to guess. Use at least 6 characters.',
      rate_limit: 'Too many tries. Wait a few minutes, then try again.',
      email_address_invalid: "That email address doesn't look right. Check it and try again.",
      age: 'Please tick the age confirmation first.',
      google: "Google sign-in isn't available right now. Use your email instead.",
      generic: 'Something went wrong. Check your connection and try again.'
    }
  },
  th: {
    home: 'กลับหน้าแรก',
    switchLang: 'English',
    signInTitle: 'เข้าสู่ระบบ',
    signInSub: 'ยินดีต้อนรับกลับมา ฝึกพูดกับ LEXIS ต่อได้เลย',
    signUpTitle: `คุยกับ LEXIS ฟรี\u00A0${TRIAL.minutes}\u00A0นาที`,
    signUpSub: 'สร้างบัญชีเพื่อเริ่มเลย ไม่ต้องผูกบัตร',
    name: 'ชื่อ-นามสกุล',
    email: 'อีเมล',
    password: 'รหัสผ่าน',
    passwordHint: 'อย่างน้อย 6 ตัวอักษร',
    age: 'ฉันยืนยันว่ามีอายุ 20 ปีขึ้นไป หรือหากอายุน้อยกว่านั้น ได้รับอนุญาตจากพ่อแม่หรือผู้ปกครองตามกฎหมายให้ใช้ LEXIS แล้ว',
    signInButton: 'เข้าสู่ระบบ',
    signUpButton: 'สร้างบัญชี',
    working: 'รอสักครู่',
    or: 'หรือ',
    google: 'ดำเนินการต่อด้วย Google',
    googleAge: 'เพิ่งเคยใช้ใช่ไหม การดำเนินการต่อด้วย Google ถือเป็นการยืนยันว่าคุณมีอายุ 20 ปีขึ้นไป หรือได้รับอนุญาตจากพ่อแม่หรือผู้ปกครองแล้ว',
    toSignUp: 'ยังไม่มีบัญชีใช่ไหม สมัครเลย',
    toSignIn: 'มีบัญชีแล้วใช่ไหม เข้าสู่ระบบ',
    checkEmail: 'อีกนิดเดียว กดลิงก์ในอีเมลที่เราส่งไป แล้วเข้าสู่ระบบ ถ้าไม่เจอ ลองดูในอีเมลขยะ',
    errors: {
      already_registered: 'อีเมลนี้มีบัญชีอยู่แล้ว เข้าสู่ระบบด้านล่างได้เลย',
      invalid_credentials: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง ตรวจสอบแล้วลองใหม่',
      email_not_confirmed: 'ยังไม่ได้ยืนยันอีเมล กดลิงก์ในอีเมลที่เราส่งไป แล้วเข้าสู่ระบบ',
      weak_password: 'รหัสผ่านนี้เดาง่ายเกินไป ใช้อย่างน้อย 6 ตัวอักษร',
      rate_limit: 'ลองหลายครั้งเกินไป รอสักสองสามนาทีแล้วลองใหม่',
      email_address_invalid: 'อีเมลนี้ดูไม่ถูกต้อง ตรวจสอบแล้วลองใหม่',
      age: 'กรุณาติ๊กยืนยันอายุก่อน',
      google: 'ตอนนี้ยังเข้าสู่ระบบด้วย Google ไม่ได้ ใช้อีเมลแทนได้เลย',
      generic: 'มีบางอย่างผิดพลาด ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่'
    }
  }
};

export const APP_TEXT = {
  en: {
    dateLocale: 'en-GB',
    back: 'Back',
    switchLang: 'ไทย',
    switchLangLabel: 'เปลี่ยนเป็นภาษาไทย',
    justTalk: 'Just Talk',
    topics: {
      everyday: { label: 'Everyday Talk', desc: 'Real conversations: daily life, friends, hobbies' },
      work: { label: 'Work & Business', desc: 'Meetings, emails, interviews, small talk' },
      travel: { label: 'Travel & Culture', desc: 'Hotels, directions, ordering food, getting help' },
      hospitality: { label: 'Hotel & Hospitality', desc: 'Serve guests: check-ins, orders, requests' }
    },
    topicTitle: 'What do you want to practice today?',
    topicSub: "Pick a topic to steer today's conversation, or skip straight in.",
    // Usage line in the header
    planOnly: (tier) => `${tier} plan`,
    passEnded: (tier) => `${tier} pass ended`,
    passLastDay: (tier) => `${tier} pass · last day`,
    passDays: (tier, days) => `${tier} pass · ${days} days left`,
    tiers: { weekly: 'weekly', monthly: 'monthly' },
    trialLeft: (m, s) => `${m}m ${s}s left in trial`,
    cancelPlan: 'Cancel plan',
    cancelAsk: 'Cancel plan?',
    cancelYes: 'Yes, cancel',
    cancelBusy: 'Cancelling…',
    cancelNo: 'Never mind',
    wontRenew: (date) => `Won't renew${date ? ` (access until ${date})` : ''}`,
    cancelFailed: "We couldn't cancel your plan. Please try again.",
    historyTitle: 'Practice history',
    signOut: 'Sign out',
    paid: 'Payment confirmed. Your pass is now active. Thank you!',
    paidSponsor: 'Thank you for adding a LEXIS Community sponsorship, it means a lot.',
    paidPending: "Thanks, we're waiting for your bank to confirm the payment. This is usually only a few seconds. Refresh this page and your pass will appear; you won't be charged twice.",
    limits: {
      trial: () => `That's your free ${TRIAL.minutes} minutes. Choose a pass to keep talking.`,
      pass_ended: () => 'Your pass has ended. Choose another to keep talking. Passes never renew on their own.',
      pass_minutes: (m) => `You've used all${m ? ` ${m}` : ' the'} minutes in this pass. Buy another to keep going.`,
      plan_minutes: (m) => `You've used all${m ? ` ${m}` : ' your'} minutes for this period. They reset when your next one starts.`
    },
    seePasses: 'See passes',
    errors: {
      connect: "LEXIS couldn't connect. Wait a minute, then try again.",
      dropped: 'The call dropped. Tap Start Talking to carry on.',
      expired: "You've been signed out. Sign in again to carry on.",
      micNone: "We can't find a microphone. Connect one, then try again.",
      micDenied: 'LEXIS needs your microphone to hear you. Allow it in your browser settings, then try again.',
      micBusy: 'Another app may be using your microphone. Close it, then try again.',
      micBlocked: 'Your browser is blocking the microphone. Allow it in your browser settings, then try again.',
      micOther: "We couldn't use your microphone. Check it's connected, then try again."
    },
    dismiss: 'Dismiss',
    readyTitle: { en: 'Ready to talk English?', th: 'Ready to talk Thai?' },
    readySub: "She's listening whenever you are. Pick a language and start talking.",
    learnEnglish: 'Learn English',
    learnThai: 'Learn Thai',
    start: 'Start Talking',
    noBooking: 'No booking. Start and stop whenever you like.',
    pastSessions: 'Past sessions',
    privacy: 'Your audio is never saved on our servers, and we store no transcripts',
    status: {
      ready: 'Ready when you are',
      preparing: 'Getting things ready...',
      connecting: 'Connecting you to LEXIS...',
      waiting: 'LEXIS is listening',
      speaking: 'LEXIS is speaking...',
      hearing: 'Listening...',
      thinking: 'Thinking...',
      noReply: "LEXIS couldn't answer that. Please say it again.",
      reconnecting: 'Reconnecting...',
      ended: 'Call ended. See you next time!'
    },
    live: {
      endTitle: 'End session',
      blocked: 'LEXIS is talking, but your browser blocked the sound. Tap to turn it on.',
      enable: 'Turn on sound',
      micOn: 'Mic on', micOff: 'Muted', mute: 'Mute your mic', unmute: 'Unmute your mic',
      soundOn: 'Sound on', soundOff: 'Sound off', muteLexis: 'Mute LEXIS', unmuteLexis: 'Unmute LEXIS',
      interrupt: 'Interrupt', interruptTitle: 'Jump in and interrupt LEXIS', interruptIdle: 'Nothing to interrupt right now',
      end: 'End Session',
      conversation: 'Conversation',
      you: 'You:'
    },
    history: {
      title: 'Your practice history',
      learning: { en: 'English', th: 'Thai' },
      short: 'Too short to grade',
      loading: 'Loading your history',
      failed: "Couldn't load your history. Try again in a moment.",
      empty: 'No sessions yet. Your practice history will show up here after your first conversation.'
    }
  },
  th: {
    dateLocale: 'th-TH',
    back: 'ย้อนกลับ',
    switchLang: 'English',
    switchLangLabel: 'Switch to English',
    justTalk: 'คุยเลย',
    topics: {
      everyday: { label: 'คุยเรื่องทั่วไป', desc: 'บทสนทนาจริง: ชีวิตประจำวัน เพื่อน งานอดิเรก' },
      work: { label: 'งานและธุรกิจ', desc: 'ประชุม อีเมล สัมภาษณ์งาน คุยเล่นกับเพื่อนร่วมงาน' },
      travel: { label: 'ท่องเที่ยวและวัฒนธรรม', desc: 'โรงแรม ถามทาง สั่งอาหาร ขอความช่วยเหลือ' },
      hospitality: { label: 'งานโรงแรมและบริการ', desc: 'ดูแลแขก: เช็กอิน รับออร์เดอร์ คำขอต่าง ๆ' }
    },
    topicTitle: 'วันนี้อยากฝึกเรื่องอะไร',
    topicSub: 'เลือกหัวข้อที่อยากคุยวันนี้ หรือเริ่มคุยเลยก็ได้',
    planOnly: (tier) => `แพ็ก${tier}`,
    passEnded: (tier) => `แพ็ก${tier}หมดอายุแล้ว`,
    passLastDay: (tier) => `แพ็ก${tier} · วันสุดท้าย`,
    passDays: (tier, days) => `แพ็ก${tier} · เหลืออีก ${days} วัน`,
    tiers: { weekly: 'รายสัปดาห์', monthly: 'รายเดือน' },
    trialLeft: (m, s) => `เหลือฟรี ${m} นาที ${s} วิ`,
    cancelPlan: 'ยกเลิกแพ็ก',
    cancelAsk: 'ยกเลิกแพ็กใช่ไหม',
    cancelYes: 'ใช่ ยกเลิกเลย',
    cancelBusy: 'กำลังยกเลิก…',
    cancelNo: 'ไม่ยกเลิก',
    wontRenew: (date) => `จะไม่ต่ออายุ${date ? ` (ใช้ได้ถึง ${date})` : ''}`,
    cancelFailed: 'ยกเลิกแพ็กไม่สำเร็จ กรุณาลองใหม่',
    historyTitle: 'ประวัติการฝึก',
    signOut: 'ออกจากระบบ',
    paid: 'ชำระเงินเรียบร้อย แพ็กของคุณใช้งานได้แล้ว ขอบคุณ!',
    paidSponsor: 'ขอบคุณที่ร่วมสนับสนุน LEXIS Community มีความหมายกับเรามาก',
    paidPending: 'ขอบคุณ เรากำลังรอธนาคารยืนยันการชำระเงิน ปกติใช้เวลาไม่กี่วินาที รีเฟรชหน้านี้แล้วแพ็กของคุณจะปรากฏ คุณจะไม่ถูกเรียกเก็บเงินซ้ำ',
    limits: {
      trial: () => `ใช้เวลาฟรีครบ ${TRIAL.minutes} นาทีแล้ว เลือกแพ็กเพื่อคุยต่อได้เลย`,
      pass_ended: () => 'แพ็กของคุณหมดอายุแล้ว เลือกแพ็กใหม่เพื่อคุยต่อได้เลย แพ็กไม่ต่ออายุเอง',
      pass_minutes: (m) => `ใช้ครบ${m ? ` ${m} นาที` : 'เวลา'}ของแพ็กนี้แล้ว ซื้อแพ็กใหม่เพื่อคุยต่อได้เลย`,
      plan_minutes: (m) => `ใช้ครบ${m ? ` ${m} นาที` : 'เวลา'}ของรอบนี้แล้ว เวลาจะเริ่มนับใหม่ในรอบถัดไป`
    },
    seePasses: 'ดูแพ็ก',
    errors: {
      connect: 'เชื่อมต่อกับ LEXIS ไม่ได้ รอสักครู่แล้วลองใหม่',
      dropped: 'สายหลุด กด "เริ่มคุย" เพื่อคุยต่อ',
      expired: 'คุณออกจากระบบแล้ว เข้าสู่ระบบอีกครั้งเพื่อคุยต่อ',
      micNone: 'ไม่พบไมโครโฟน เชื่อมต่อไมโครโฟนแล้วลองใหม่',
      micDenied: 'LEXIS ต้องใช้ไมโครโฟนเพื่อฟังคุณ อนุญาตในการตั้งค่าเบราว์เซอร์แล้วลองใหม่',
      micBusy: 'อาจมีแอปอื่นใช้ไมโครโฟนอยู่ ปิดแอปนั้นแล้วลองใหม่',
      micBlocked: 'เบราว์เซอร์บล็อกไมโครโฟนอยู่ อนุญาตในการตั้งค่าเบราว์เซอร์แล้วลองใหม่',
      micOther: 'ใช้ไมโครโฟนไม่ได้ ตรวจสอบการเชื่อมต่อแล้วลองใหม่'
    },
    dismiss: 'ปิด',
    // \u2060 stops Thai line-breaking from splitting ภาษา|อังกฤษ on a phone.
    readyTitle: { en: 'มาคุยภาษา\u2060อังกฤษกัน', th: 'มาคุยภาษา\u2060ไทยกัน' },
    readySub: 'LEXIS พร้อมฟังเสมอ เลือกภาษาแล้วเริ่มคุยได้เลย',
    learnEnglish: 'ภาษาอังกฤษ',
    learnThai: 'ภาษาไทย',
    start: 'เริ่มคุย',
    noBooking: 'ไม่ต้องจองเวลา เริ่มหรือหยุดเมื่อไหร่ก็ได้',
    pastSessions: 'การฝึกที่ผ่านมา',
    privacy: 'เราไม่บันทึกเสียงของคุณไว้บนเซิร์ฟเวอร์ และไม่เก็บบทสนทนา',
    status: {
      ready: 'พร้อมเมื่อไหร่ก็เริ่มได้เลย',
      preparing: 'กำลังเตรียมความพร้อม...',
      connecting: 'กำลังเชื่อมต่อกับ LEXIS...',
      waiting: 'LEXIS กำลังฟังอยู่',
      speaking: 'LEXIS กำลังพูด...',
      hearing: 'กำลังฟัง...',
      thinking: 'กำลังคิด...',
      noReply: 'LEXIS ตอบไม่ได้ กรุณาพูดอีกครั้ง',
      reconnecting: 'กำลังเชื่อมต่อใหม่...',
      ended: 'จบการสนทนาแล้ว ไว้คุยกันใหม่!'
    },
    live: {
      endTitle: 'จบการสนทนา',
      blocked: 'LEXIS กำลังพูด แต่เบราว์เซอร์ปิดเสียงไว้ แตะเพื่อเปิดเสียง',
      enable: 'เปิดเสียง',
      // States, not commands: เปิดไมค์ alone would read as "turn the mic on".
      micOn: 'ไมค์เปิด', micOff: 'ไมค์ปิด', mute: 'ปิดไมค์ของคุณ', unmute: 'เปิดไมค์ของคุณ',
      soundOn: 'เสียงเปิด', soundOff: 'เสียงปิด', muteLexis: 'ปิดเสียง LEXIS', unmuteLexis: 'เปิดเสียง LEXIS',
      interrupt: 'พูดแทรก', interruptTitle: 'พูดแทรก LEXIS ได้เลย', interruptIdle: 'ตอนนี้ LEXIS ไม่ได้พูดอยู่',
      end: 'วางสาย',
      conversation: 'บทสนทนา',
      you: 'คุณ:'
    },
    history: {
      title: 'ประวัติการฝึกของคุณ',
      learning: { en: 'ภาษาอังกฤษ', th: 'ภาษาไทย' },
      short: 'สั้นเกินไปที่จะสรุปผล',
      loading: 'กำลังโหลดประวัติ',
      failed: 'โหลดประวัติไม่ได้ ลองใหม่ในอีกสักครู่',
      empty: 'ยังไม่มีการฝึก ประวัติจะแสดงที่นี่หลังจากคุยครั้งแรก'
    }
  }
};
