// Copy for the LEXIS phrase carousels, kept out of build_phrase_carousels.mjs
// (22 Dec 2026) so the Pinterest pins (brand-kit/pinterest/build_pins.py)
// read the same verified phrases instead of a second copy that could drift.
// Importing this file renders nothing.
//
// ---- COPY. Edit here, then re-run build_phrase_carousels.mjs (and
// brand-kit/pinterest/build_pins.py if an English-audience phrase changed).
//
// Accuracy rules this copy was written to (CLAUDE.md, batch brief):
//   - every English "say this instead" is a real error with a real fix, and
//     the note says WHY in one line, because a correction with no reason is
//     just something to memorise. The tone is "there's a more natural way",
//     never "you're wrong": the wrong line is shown muted, not struck out.
//   - Thai tones were worked out from consonant class, live/dead syllable and
//     tone mark for every syllable, not copied from a phrasebook. Spelling
//     follows the Royal Institute where colloquial spelling differs, which is
//     why "how much" is กี่บาท rather than the commonly misspelt เท่าไหร่, and
//     the bill is เช็กบิล (RI: เช็ก = to check, เช็ค = a cheque).
//   - LEXIS is a virtual conversation partner (คู่สนทนาเสมือน). Nothing here
//     calls it, or implies it is, a person; nothing promises a result.
//
// Romanization: k/kh, p/ph, t/th (the h is a puff of air), long vowels
// doubled, "aw" for the vowel อ. Tone marks: a mid, à low, â falling,
// á high, ǎ rising. Every slide that has romanization carries that key.
//
// In Thai headings, <br> is placed by hand: Thai has no spaces between words,
// so the browser's own breaks can split a phrase mid-idea. English inside a
// Thai heading is wrapped in <span class="en"> so it sets in Fraunces rather
// than whatever Latin face the system falls back to.
export const CAROUSELS = [
  {
    id: 'th-direct-translation', lang: 'th',
    hook: {
      k: 'ภาษาอังกฤษในชีวิตประจำวัน',
      h: '“เปิดไฟ”<br>ภาษาอังกฤษ<br>พูดว่าอะไร?',
      s: '3 ประโยคที่คนไทยมักแปลตรงตัว ฟังแล้วพอเข้าใจ แต่เจ้าของภาษาไม่พูดแบบนี้',
    },
    fixes: [
      { k: 'เปิดไฟ', from: 'Open the light.', to: 'Turn on the light.',
        note: 'ไฟ ทีวี และแอร์ ใช้ turn on กับ turn off ส่วน open กับ close ใช้กับประตู หน้าต่าง หรือกล่อง' },
      { k: 'ช่วยปิดแอร์หน่อย', from: 'Can you close the air?', to: 'Can you turn off the AC?',
        note: 'air คำเดียวแปลว่าอากาศ ถ้าหมายถึงเครื่องปรับอากาศ ให้พูดว่า AC หรือ air con' },
      { k: 'ชอบมาก', from: 'I very like it.', to: 'I really like it.',
        note: 'very ใช้ขยายคำคุณศัพท์ เช่น very good แต่ไม่ใช้ขยายกริยาอย่าง like ให้ใช้ really หรือพูดว่า I like it a lot' },
    ],
    caption: [
      '“เปิดไฟ” ภาษาอังกฤษพูดว่าอะไร?',
      'ถ้าแปลตรงตัวจะได้ Open the light ซึ่งฟังแล้วพอเข้าใจ แต่เจ้าของภาษาจะพูดว่า Turn on the light',
      'ปัดดู 3 ประโยคที่คนไทยมักแปลตรงตัว พร้อมวิธีพูดที่เป็นธรรมชาติกว่า แล้วลองพูดออกเสียงตามดูนะ',
    ],
    hashtags: ['ภาษาอังกฤษ', 'เรียนภาษาอังกฤษ', 'ฝึกพูดภาษาอังกฤษ', 'ภาษาอังกฤษในชีวิตประจำวัน', 'แปลตรงตัว', 'LEXIS'],
  },
  {
    id: 'th-work-hotel', lang: 'th',
    hook: {
      k: 'ภาษาอังกฤษที่ทำงาน',
      h: 'พูดที่ออฟฟิศ<br>และหน้าเคาน์เตอร์<br>โรงแรม',
      s: '3 ประโยคที่ได้ใช้บ่อย กับวิธีพูดที่เป็นธรรมชาติกว่า',
    },
    fixes: [
      { k: 'มาคุยเรื่องแผนงานกัน', from: 'Let’s discuss about the plan.', to: 'Let’s discuss the plan.',
        note: 'discuss ไม่ต้องมี about ตามหลัง ถ้าอยากใช้ about ให้พูดว่า talk about แทน' },
      { k: 'ขอยืมปากกาหน่อย', from: 'Can you borrow me a pen?', to: 'Can I borrow a pen?',
        note: 'borrow คือเราเป็นคนยืม ส่วน lend คือให้คนอื่นยืม จะพูดว่า Could you lend me a pen? ก็ได้' },
      { k: 'ขอโทษที่ให้รอ', from: 'Sorry for waiting.', to: 'Sorry to keep you waiting.',
        note: 'Sorry for waiting ฟังเหมือนเราขอโทษที่ตัวเองเป็นคนรอ ถ้าแขกเป็นคนรอ ให้พูดว่า Sorry to keep you waiting หรือ Thank you for waiting' },
    ],
    caption: [
      'ภาษาอังกฤษที่ออฟฟิศและหน้าเคาน์เตอร์โรงแรม',
      'discuss ไม่ต้องมี about, borrow กับ lend ไม่เหมือนกัน และถ้าแขกเป็นคนรอ ให้พูดว่า Sorry to keep you waiting',
      'ปัดดูทั้ง 3 ประโยค เซฟเก็บไว้ แล้วลองพูดออกเสียงก่อนใช้จริง',
    ],
    hashtags: ['ภาษาอังกฤษในที่ทำงาน', 'ภาษาอังกฤษสำหรับโรงแรม', 'ภาษาอังกฤษ', 'ฝึกพูดภาษาอังกฤษ', 'เรียนภาษาอังกฤษ', 'LEXIS'],
  },
  {
    id: 'th-small-talk', lang: 'th',
    hook: {
      k: 'ภาษาอังกฤษสำหรับคุยเล่น',
      h: '<span class="en">I’m boring</span><br>กับ <span class="en">I’m bored</span><br>ไม่เหมือนกันนะ',
      //  : ๆ must never start a line, and it sits after a space.
      s: '3 จุดเล็ก ๆ ที่คนไทยมักพลาด เวลาคุยกับเพื่อนต่างชาติ',
    },
    fixes: [
      { k: 'ฉันเบื่อ', from: 'I’m boring.', to: 'I’m bored.',
        note: 'I’m boring แปลว่า ฉันเป็นคนน่าเบื่อ ถ้ารู้สึกเบื่อให้ใช้ bored แบบเดียวกับ I’m excited (ฉันตื่นเต้น) ไม่ใช่ I’m exciting' },
      { k: 'เคยไปญี่ปุ่น', from: 'I have ever been to Japan.', to: 'I’ve been to Japan.',
        note: 'ถ้าบอกว่าเคยทำอะไร ใช้ I’ve been ได้เลย ไม่ต้องใส่ ever ส่วน ever มักใช้ในคำถาม เช่น Have you ever been to Japan?' },
      { k: 'เมื่อวานไปตลาด', from: 'Yesterday I go to the market.', to: 'Yesterday I went to the market.',
        note: 'ภาษาไทยไม่ต้องเปลี่ยนรูปกริยา แต่ภาษาอังกฤษต้องเปลี่ยนเมื่อพูดถึงเรื่องที่ผ่านมาแล้ว go จึงกลายเป็น went' },
    ],
    caption: [
      'I’m boring กับ I’m bored ไม่เหมือนกันนะ',
      'I’m boring แปลว่า ฉันเป็นคนน่าเบื่อ ส่วน I’m bored แปลว่า ฉันรู้สึกเบื่อ',
      'ปัดดู 3 จุดเล็ก ๆ ที่คนไทยมักพลาดเวลาคุยกับเพื่อนต่างชาติ แล้วลองพูดออกเสียงตามดู',
    ],
    hashtags: ['ภาษาอังกฤษ', 'เรียนภาษาอังกฤษ', 'ฝึกพูดภาษาอังกฤษ', 'ไวยากรณ์อังกฤษ', 'ภาษาอังกฤษในชีวิตประจำวัน', 'LEXIS'],
  },
  {
    id: 'en-polite-particles', lang: 'en',
    hook: {
      k: 'Survival Thai',
      h: 'One little word<br>makes your Thai<br>polite',
      s: 'ครับ or ค่ะ. Who says which, and four everyday phrases to use them with.',
    },
    phrases: [
      { k: 'Polite particles', items: [
        { th: 'ครับ', rom: 'khráp', en: 'Men: add it to the end of a sentence' },
        { th: 'ค่ะ · คะ', rom: 'khâ · khá', en: 'Women: ค่ะ, or คะ for a question' },
      ], note: 'They don’t change the meaning. They make it polite, and you’ll hear them everywhere.' },
      { k: 'Hello and thank you', items: [
        { th: 'สวัสดีครับ/ค่ะ', rom: 'sà-wàt-dii khráp/khâ', en: 'Hello, and goodbye too' },
        { th: 'ขอบคุณครับ/ค่ะ', rom: 'khàwp-khun khráp/khâ', en: 'Thank you' },
      ] },
      { k: 'Sorry and no worries', items: [
        { th: 'ขอโทษครับ/ค่ะ', rom: 'khǎw-thôht khráp/khâ', en: 'Sorry, or excuse me' },
        { th: 'ไม่เป็นไรครับ/ค่ะ', rom: 'mâi pen rai khráp/khâ', en: 'No worries, it’s OK' },
      ], note: 'ไม่เป็นไร is also the reply to ขอบคุณ, like “you’re welcome”.' },
    ],
    caption: [
      'Want your Thai to sound polite? Start with one little word.',
      'Men end their sentences with ครับ (khráp). Women use ค่ะ (khâ), and คะ (khá) for questions. Swipe for four everyday phrases to put them on.',
      'Save this, then say each one out loud.',
    ],
    hashtags: ['LearnThai', 'ThaiLanguage', 'SpeakThai', 'ThaiPhrases', 'SurvivalThai', 'LEXIS'],
  },
  {
    id: 'en-food-ordering', lang: 'en',
    hook: {
      k: 'Survival Thai',
      h: 'Order food<br>in Thai',
      s: 'Five short lines for the menu, the spice and the bill.',
    },
    phrases: [
      { k: 'At the menu', items: [
        { th: 'เอาอันนี้ครับ/ค่ะ', rom: 'ao an-níi khráp/khâ', en: 'I’ll have this one' },
      ], note: 'Point at the menu as you say it.' },
      { k: 'The spice question', items: [
        { th: 'ไม่เผ็ด', rom: 'mâi phèt', en: 'Not spicy' },
        { th: 'เผ็ดนิดหน่อย', rom: 'phèt nít-nòi', en: 'A little spicy' },
      ], note: 'ph is a p with a puff of air, not an f.' },
      { k: 'The end of the meal', items: [
        { th: 'อร่อยมาก', rom: 'à-ròi mâak', en: 'Really delicious' },
        { th: 'เช็กบิลด้วยครับ/ค่ะ', rom: 'chék bin dûay khráp/khâ', en: 'The bill, please' },
      ] },
    ],
    caption: [
      'Ordering food in Thai, in five short lines.',
      'Point at the menu, ask for not spicy (or just a little), say it was delicious, and ask for the bill.',
      'Save this for your next meal out, then say each line out loud.',
    ],
    hashtags: ['LearnThai', 'ThaiFood', 'ThaiPhrases', 'SpeakThai', 'SurvivalThai', 'LEXIS'],
  },
  {
    id: 'en-getting-around', lang: 'en',
    hook: {
      k: 'Survival Thai',
      h: 'Get around<br>in Thai',
      s: 'Taxis, directions, and where the bathroom is.',
    },
    phrases: [
      { k: 'In a taxi', items: [
        { th: 'ไปสนามบินครับ/ค่ะ', rom: 'pai sà-nǎam-bin khráp/khâ', en: 'To the airport, please' },
        { th: 'ไปสนามบินกี่บาทครับ/คะ', rom: 'pai sà-nǎam-bin kìi bàat khráp/khá', en: 'How much to the airport?' },
      ], note: 'Swap สนามบิน for wherever you’re going. Women end a question with คะ (khá), not ค่ะ.' },
      { k: 'Finding your way', items: [
        { th: 'ห้องน้ำอยู่ที่ไหนครับ/คะ', rom: 'hâwng-náam yùu thîi-nǎi khráp/khá', en: 'Where’s the bathroom?' },
      ], note: 'Put any place in front of อยู่ที่ไหน (yùu thîi-nǎi) to ask where it is.' },
      { k: 'Directions', items: [
        { th: 'เลี้ยวซ้าย · เลี้ยวขวา', rom: 'líao sáai · líao khwǎa', en: 'Turn left · Turn right' },
        { th: 'จอดตรงนี้ครับ/ค่ะ', rom: 'jàwt trong-níi khráp/khâ', en: 'Stop here, please' },
      ] },
    ],
    caption: [
      'Getting around in Thai: taxis, directions and finding the bathroom.',
      'Every line has the Thai script and a romanization with tone marks.',
      'Save it before your next trip, then practice saying each line out loud.',
    ],
    hashtags: ['LearnThai', 'ThailandTravel', 'ThaiPhrases', 'SpeakThai', 'SurvivalThai', 'LEXIS'],
  },
  // ---- Christmas and New Year 2026 (added 20 Dec 2026, owner: "add in
  // Christmas posts"). Same accuracy rules as above: every "say this
  // instead" is a real slip Thai speakers make, and the Thai tones were
  // worked out syllable by syllable (สุข sùk, สันต์ sǎn, คริสต์ khrít,
  // มาส mâat, ใหม่ mài with its leading ห, ให้ hâi, เที่ยว thîao, สนุก sà-nùk).
  {
    id: 'th-christmas-hotel', lang: 'th',
    hook: {
      k: 'ภาษาอังกฤษสำหรับโรงแรม',
      h: 'ช่วงคริสต์มาส<br>แขกต่างชาติเยอะ<br>พูดแบบนี้',
      s: '3 ประโยคหน้าเคาน์เตอร์ที่ได้ใช้บ่อยช่วงไฮซีซัน กับวิธีพูดที่สุภาพกว่า',
    },
    fixes: [
      { k: 'ห้องเต็มแล้ว', from: 'The room is full.', to: 'We’re fully booked.',
        note: 'The room is full แปลว่าในห้องมีคนหรือของเต็มไปหมด ถ้าไม่มีห้องว่างแล้ว ให้พูดว่า We’re fully booked' },
      { k: 'กรุณารอสักพักนะคะ', from: 'Wait a minute.', to: 'One moment, please.',
        note: 'Wait a minute ฟังห้วนและบางครั้งแปลว่า เดี๋ยวนะ มีอะไรผิด ถ้าขอให้แขกรอ ให้พูดว่า One moment, please' },
      { k: 'มีอะไรให้ช่วยไหมคะ', from: 'What do you want?', to: 'How can I help you?',
        note: 'What do you want? ฟังเหมือนไม่พอใจ ถ้าอยากถามว่าแขกต้องการอะไร ให้พูดว่า How can I help you?' },
    ],
    caption: [
      'ช่วงคริสต์มาสแขกต่างชาติเยอะ หน้าเคาน์เตอร์ต้องพูดแบบนี้',
      'ห้องเต็มพูดว่า We’re fully booked ขอให้แขกรอพูดว่า One moment, please และถามว่ามีอะไรให้ช่วยพูดว่า How can I help you?',
      'ปัดดูทั้ง 3 ประโยค เซฟเก็บไว้ แล้วลองพูดออกเสียงก่อนเข้ากะ',
    ],
    hashtags: ['ภาษาอังกฤษสำหรับโรงแรม', 'ภาษาอังกฤษในที่ทำงาน', 'คริสต์มาส', 'ฝึกพูดภาษาอังกฤษ', 'เรียนภาษาอังกฤษ', 'LEXIS'],
  },
  {
    id: 'th-christmas-greetings', lang: 'th',
    hook: {
      k: 'ภาษาอังกฤษช่วงคริสต์มาส',
      h: 'มีคนบอก<br><span class="en">Merry Christmas</span><br>ตอบว่าอะไรดี?',
      s: '3 ประโยคช่วงเทศกาล ที่คนไทยมักพูดแบบแปลตรงตัว',
    },
    fixes: [
      { k: 'เหมือนกันนะ', from: 'Same same!', to: 'Merry Christmas to you too!',
        note: 'Same same เป็นภาษาอังกฤษแบบไทย ๆ ถ้ามีคนอวยพร ให้ตอบคำอวยพรเดิม แล้วต่อด้วย to you too' },
      { k: 'ขอให้มีความสุขนะ', from: 'I wish you have a happy.', to: 'I hope you have a great holiday!',
        note: 'happy เป็นคำคุณศัพท์ ต้องมีคำนามตามหลัง เช่น a happy holiday และหลัง wish ไม่ใช้ you have ให้ใช้ I hope แทน' },
      { k: 'คริสต์มาสไปไหน', from: 'Christmas you go where?', to: 'Where are you going for Christmas?',
        note: 'คำถามภาษาอังกฤษขึ้นต้นด้วยคำถาม where แล้วตามด้วย are you going เรื่องที่วางแผนไว้แล้ว' },
    ],
    caption: [
      'มีคนบอก Merry Christmas ตอบว่าอะไรดี?',
      'อย่าตอบว่า Same same! ให้ตอบว่า Merry Christmas to you too!',
      'ปัดดูอีก 2 ประโยคช่วงเทศกาล แล้วลองพูดออกเสียงตามดูนะ',
    ],
    hashtags: ['คริสต์มาส', 'MerryChristmas', 'ภาษาอังกฤษ', 'ฝึกพูดภาษาอังกฤษ', 'ภาษาอังกฤษในชีวิตประจำวัน', 'LEXIS'],
  },
  {
    id: 'th-new-year', lang: 'th',
    hook: {
      k: 'ภาษาอังกฤษช่วงปีใหม่',
      h: 'อวยพรปีใหม่<br>เป็นภาษาอังกฤษ<br>ให้ถูก',
      s: '3 ประโยคช่วงปีใหม่ และชาเลนจ์ 7 วัน 7 สถานการณ์ เริ่ม 1 มกราคม',
    },
    fixes: [
      { k: 'สวัสดีปีใหม่เหมือนกัน', from: 'Happy New Year too.', to: 'Happy New Year to you too!',
        note: 'too ต้องมาพร้อม to you จะได้แปลว่า ขอให้คุณมีความสุขเช่นกัน' },
      { k: 'ปีนี้ฉันตั้งใจจะฝึกภาษาอังกฤษ', from: 'This year I will to practise English.', to: 'This year I’m going to practise English.',
        note: 'หลัง will ใช้กริยาได้เลย ไม่ต้องมี to ส่วนเรื่องที่ตั้งใจไว้แล้ว ใช้ I’m going to ฟังเป็นธรรมชาติกว่า' },
      { k: 'ขอให้ปีหน้าดีกว่านี้', from: 'I hope next year better.', to: 'I hope next year is even better.',
        note: 'ประโยคภาษาอังกฤษต้องมีกริยา ภาษาไทยละได้ แต่ภาษาอังกฤษต้องใส่ is' },
    ],
    caption: [
      'อวยพรปีใหม่เป็นภาษาอังกฤษให้ถูก',
      'ตอบว่า Happy New Year to you too! และถ้าตั้งใจจะทำอะไร ให้พูดว่า This year I’m going to...',
      'เริ่ม 1 มกราคม ชาเลนจ์ 7 วัน 7 สถานการณ์ ฝึกพูดวันละ 1 สถานการณ์ ติดตามได้ทาง LINE',
    ],
    hashtags: ['ปีใหม่', 'HappyNewYear', 'ภาษาอังกฤษ', 'ฝึกพูดภาษาอังกฤษ', 'เป้าหมายปีใหม่', 'LEXIS'],
  },
  {
    id: 'en-holiday-wishes', lang: 'en',
    hook: {
      k: 'Survival Thai',
      h: 'Holiday wishes<br>in Thai',
      s: 'Merry Christmas, Happy New Year, and one warm wish for anyone travelling.',
    },
    phrases: [
      { k: 'Christmas', items: [
        { th: 'สุขสันต์วันคริสต์มาส', rom: 'sùk-sǎn wan khrít-mâat', en: 'Merry Christmas' },
      ], note: 'You’ll see it on every mall sign in Bangkok this week.' },
      { k: 'New Year', items: [
        { th: 'สวัสดีปีใหม่', rom: 'sà-wàt-dii pii mài', en: 'Happy New Year' },
        { th: 'ขอให้มีความสุขมาก ๆ', rom: 'khǎw hâi mii khwaam-sùk mâak mâak', en: 'Wishing you lots of happiness' },
      ], note: 'ๆ means “say the word again”, so มาก ๆ is mâak mâak.' },
      { k: 'For someone travelling', items: [
        { th: 'เที่ยวให้สนุกนะ', rom: 'thîao hâi sà-nùk ná', en: 'Have a fun trip!' },
      ], note: 'Add ครับ (khráp) or ค่ะ (khâ) at the end to make it polite.' },
    ],
    caption: [
      'Holiday wishes in Thai, for Christmas and New Year.',
      'สุขสันต์วันคริสต์มาส (sùk-sǎn wan khrít-mâat) is Merry Christmas, and สวัสดีปีใหม่ (sà-wàt-dii pii mài) is Happy New Year.',
      'Save this and say one to someone this week.',
    ],
    hashtags: ['LearnThai', 'ThaiPhrases', 'MerryChristmas', 'HappyNewYear', 'SpeakThai', 'LEXIS'],
  },
];
