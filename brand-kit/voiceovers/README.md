# Voiceover reels

Six ready-to-post 9:16 reels, 16–23 seconds each. Each is a narrator's voice
over a slow push-in on a LEXIS portrait. Rebuild all of them with
`python3 brand-kit/voiceovers/build_vo_reels.py`.

| File | Audience | Links to | Voice (ElevenLabs v4) |
|---|---|---|---|
| `lexis-vo-reel-en.mp4` | Anyone practising spoken English | `/` | Sarah – Warm & Conversational |
| `lexis-vo-reel-th.mp4` | Thai hotel, restaurant and tourism staff | `/th/practice/hospitality-english` | Aom – Gentle, Confident, Smooth |
| `lexis-vo-reel-th-interview.mp4` | Thai job-seekers | `/th/practice/interview-english` | Aom |
| `lexis-vo-reel-th-travel.mp4` | Thai travellers | `/th/practice/travel-english` | Malee – Cheerful, Bright, Lively |
| `lexis-vo-reel-th-work.mp4` | Thai office workers | `/th/practice/business-english` | Aom |
| `lexis-vo-reel-en-learn-thai.mp4` | English-speaking expats learning Thai | `/` | Sarah |

The exact scripts for the last four are the `prompt` text in each flow on the
ElevenLabs canvas. The caption text in `build_vo_reels.py` follows them line
for line.

The `take2` MP3s are alternate reads of the same script. To swap a take in,
point `audio=` at it in the build script and re-measure the caption cue
times (see the docstring).

## Scripts (as sent to eleven_v4)

**EN**

> [warmly] You've studied English for years… so why does speaking still feel
> so hard? [short pause] Because speaking takes PRACTICE. With LEXIS, you just
> talk — out loud, in real time — and get gentle corrections as you go. Job
> interviews. Travel. Work. Everyday chat. [excited] Try it free for fifteen
> minutes, no card needed. [warmly] Learn with LEXIS dot com.

**TH**

> [warmly] แขกต่างชาติเดินมาที่เคาน์เตอร์… คุณพร้อมตอบเป็นภาษาอังกฤษแล้วหรือยัง?
> [short pause] กับเล็กซิส คุณได้ซ้อมพูดจริง ออกเสียงจริง — เล็กซิสรับบทเป็นแขก
> ส่วนคุณรับบทพนักงาน เช็คอิน รับออร์เดอร์ รับมือคำร้องเรียน [excited]
> ทดลองฟรีสิบห้านาที ไม่ต้องผูกบัตร [warmly] ที่ เลิร์น-วิท-เล็กซิส ดอท คอม

## Rules these follow

- **The narrator is not LEXIS.** They talk *about* LEXIS in the third person
  and never claim to be it, so no ad implies LEXIS is a person.
- **Facts come from `frontend/src/content/facts.js`.** "15 minutes free, no
  card" is `TRIAL.minutes`. If that changes, re-record; don't just re-caption.
- **The Thai script says what the Hospitality topic actually does.** LEXIS
  plays the guest, and the learner plays the staff member.

## Suggested post captions

> **Superseded, do not paste.** These captions and links are out of date and kept only as a record. The live captions are generated from `brand-kit/schedule/posts.mjs`: edit it, run `node brand-kit/schedule/build.mjs`, and post from `brand-kit/phone/DAILY-POSTS.txt` or `brand-kit/phone/platforms/<app>.txt`.

**EN:** Speaking English is a skill, and skills need reps. Talk out loud with
LEXIS and get gentle corrections as you go. 15 minutes free, no card.
learnwithlexis.com?utm_source=tiktok&utm_medium=social&utm_campaign=vo_en

**TH hotel:** ทำงานโรงแรม ร้านอาหาร หรือท่องเที่ยว? ซ้อมพูดภาษาอังกฤษกับแขกก่อนเจอของจริง
LEXIS รับบทเป็นแขก คุณรับบทพนักงาน ทดลองฟรี 15 นาที ไม่ต้องผูกบัตร
learnwithlexis.com/th/practice/hospitality-english?utm_source=tiktok&utm_medium=social&utm_campaign=vo_th_hotel

**TH interview:** สัมภาษณ์งานเป็นภาษาอังกฤษเร็ว ๆ นี้? ซ้อมตอบคำถามออกเสียงจริงกับ LEXIS ก่อน ได้คำแนะนำระหว่างคุย ทดลองฟรี 15 นาที ไม่ต้องผูกบัตร
learnwithlexis.com/th/practice/interview-english?utm_source=tiktok&utm_medium=social&utm_campaign=vo_th_interview

**TH travel:** เที่ยวต่างประเทศครั้งหน้า สั่งอาหาร ถามทาง เช็คอินเองได้ ซ้อมพูดกับ LEXIS ก่อนบิน ทดลองฟรี 15 นาที ไม่ต้องผูกบัตร
learnwithlexis.com/th/practice/travel-english?utm_source=tiktok&utm_medium=social&utm_campaign=vo_th_travel

**TH work:** ประชุมกับทีมต่างชาติแล้วพูดไม่ออก? ซ้อมภาษาอังกฤษที่ใช้ในที่ทำงานกับ LEXIS ทดลองฟรี 15 นาที ไม่ต้องผูกบัตร
learnwithlexis.com/th/practice/business-english?utm_source=tiktok&utm_medium=social&utm_campaign=vo_th_work

**EN learn Thai (expat groups, Facebook, Reddit r/Thailand):** Your Thai still stops at "sawasdee"? Practise speaking Thai out loud with LEXIS, everyday conversations with gentle corrections. 15 minutes free, no card.
learnwithlexis.com?utm_source=facebook&utm_medium=social&utm_campaign=vo_en_learn_thai

## Entertainment batch (2 Oct 2026): funny, travel, culture

These five earn a follow on their own and mention LEXIS only at the end.
Funny means laughing *with* learners: the Thinglish reel says outright the
phrases aren't wrong, just unnatural. In the tongue-twister reel the Thai
line is said by Aom (Thai voice), spliced between two Sarah takes, so the
tones are a native speaker's.

| File | Audience | Voice |
|---|---|---|
| `lexis-vo-reel-th-thinglish.mp4` | Thai: "Open the light", "Close the air", "Check bin" → natural English | Malee |
| `lexis-vo-reel-th-airport.mp4` | Thai travellers: 4 airport sentences | Aom |
| `lexis-vo-reel-en-mai-mai.mp4` | Expats/tourists: ไม้ใหม่ไม่ไหม้ใช่ไหม tones tongue-twister | Sarah + Aom |
| `lexis-vo-reel-en-etiquette.mp4` | Visitors: the wai, the head, the feet, mai pen rai | Sarah |
| `lexis-vo-reel-en-nicknames.mp4` | Expats: why your colleague is called Pancake | Sarah |

### Captions

> **Superseded, do not paste.** These captions and links are out of date and kept only as a record. The live captions are generated from `brand-kit/schedule/posts.mjs`: edit it, run `node brand-kit/schedule/build.mjs`, and post from `brand-kit/phone/DAILY-POSTS.txt` or `brand-kit/phone/platforms/<app>.txt`.

**TH Thinglish:** ประโยคไหนที่คุณพูดบ่อยที่สุด? 😂 "Open the light" "Close the air" "Check bin" ไม่ผิดนะ ฝรั่งก็พอเข้าใจ แต่ถ้าอยากพูดให้เป็นธรรมชาติ ลองซ้อมพูดกับ LEXIS ทดลองฟรี 15 นาที ไม่ต้องผูกบัตร
learnwithlexis.com/th/practice/everyday-english?utm_source=tiktok&utm_medium=social&utm_campaign=fun_th_thinglish
#ภาษาอังกฤษ #ฝึกพูดภาษาอังกฤษ #Thinglish #เรียนภาษาอังกฤษ

**TH airport:** เซฟไว้ก่อนบิน ✈️ 4 ประโยคที่ต้องใช้ที่สนามบิน ซ้อมพูดออกเสียงจริงกับ LEXIS ทดลองฟรี 15 นาที ไม่ต้องผูกบัตร
learnwithlexis.com/th/practice/travel-english?utm_source=tiktok&utm_medium=social&utm_campaign=travel_th_airport
#เที่ยวต่างประเทศ #ภาษาอังกฤษเที่ยว #สนามบิน #ฝึกพูดภาษาอังกฤษ

**EN mai mai:** Six words. Almost all "mai". 😅 ไม้ใหม่ไม่ไหม้ใช่ไหม: "New wood doesn't burn, does it?" Try it out loud and tell us how it went. Practise speaking Thai with LEXIS, 15 minutes free, no card.
learnwithlexis.com?utm_source=tiktok&utm_medium=social&utm_campaign=fun_en_maimai
#LearnThai #ThaiLanguage #ThaiTones #Thailand #Expat

**EN etiquette:** Save this before your trip 🇹🇭 The wai, the head, the feet, and the most useful phrase in Thailand: mai pen rai. Want to say more than sawasdee? Practise speaking Thai with LEXIS, 15 minutes free, no card.
learnwithlexis.com?utm_source=instagram&utm_medium=social&utm_campaign=culture_en_etiquette
#ThailandTravel #ThaiCulture #LearnThai #Bangkok #TravelTips

**EN nicknames:** Pancake, Benz, Golf, Pepsi 😄 Thai nicknames are the best. What's the funniest one you've heard? Practise speaking Thai with LEXIS, 15 minutes free, no card.
learnwithlexis.com?utm_source=facebook&utm_medium=social&utm_campaign=culture_en_nicknames
#ThaiCulture #LearnThai #ExpatLife #Thailand

## LEXIS's own voice (found 16 Dec 2026)

The website hero clip (`frontend/public/marketing/lexis-intro-hero.*`) is
LEXIS's canonical voice, and it is **ElevenLabs "Jordan – Millennial Mom"**,
voice id `mtV3PLomLvma8XKmZIju`, saved in the workspace. How that was
established, so nobody has to redo it:

- The clip is two Higgsfield `wan2_7` renders from 16 Sep 2026 joined at
  8.3 s: jobs `c877089b-e88b-41f3-b47f-76d5182da109` (0–8.3 s) and
  `9d9c5114-5767-4909-acb5-53359e5451e3` (the rest). Their audio matches the
  clip exactly (envelope correlation 1.000).
- Higgsfield did not make the voice: the renders were driven by audio
  uploaded minutes earlier. Upload `8d215eaa-c78b-4ac0-b590-ae612e080b4f` is
  the 29.91 s voice-over HeroVideo.jsx mentions (44.1 kHz mono, ElevenLabs'
  export format).
- Speaker-embedding match (resemblyzer) of that upload and of the clip
  against every English female voice in the workspace: Jordan 0.974 / 0.965;
  the next best was Sarah at 0.76. A fresh Jordan read in Thai scored 0.87
  against the clip.

So: **use Jordan for anything where LEXIS herself speaks** (on-camera reels,
first-person lines). Sarah, Aom and Malee are narrators in the older reels,
not LEXIS. Jordan is an American English voice; her Thai is produced by
eleven_v4 and has not been judged by a Thai listener.
