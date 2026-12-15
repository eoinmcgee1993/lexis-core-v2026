# Rebuild: all six reels with LEXIS on camera (15 Dec 2026)

Why: the owner watched piece 6 and said it does not sound like LEXIS and is a
still image. Both are true of all six pieces. The batch-3 format
(`brand-kit/voiceovers/build_vo_reels.py`) is a still portrait with a slow
push-in, and the voice is an ElevenLabs narrator (Malee, Aom or Sarah) talking
about LEXIS in the third person. In the app, LEXIS is OpenAI's `marin` voice at
0.85 speed (`backend/app.mjs`), and on the site she speaks in first person on
camera (`frontend/public/marketing/lexis-intro-hero.mp4`).

Status: **nothing is generated.** This file is the plan and the first-person
scripts, so the native Thai read can start while the other blockers are
cleared. The narrator reels (`lexis-vo-reel-th-*.mp4`) stay in the repo but are
not to be posted unless the owner says so.

## What the rebuild needs

| Need | State |
|---|---|
| Higgsfield credits | **Blocked on the owner.** The account is on the free plan with 0 credits (checked 15 Dec). Only 2 free "cameo" generations remain, which is a different feature. |
| A price | Not obtained. Higgsfield only quotes once the audio and portrait are uploaded, so there is no number yet for six clips of about 18 s. Get a quote first and buy against it. |
| LEXIS's Thai voice | **Open decision, see below.** There is no saved LEXIS voice in the ElevenLabs workspace, and the website clip's voice is English. LEXIS has never been heard speaking Thai on camera. |
| First-person Thai scripts | Drafted below by Claude. Written from the batch-3 scripts and the Thai captions of the website clip, not machine-translated. **Not read by a native speaker.** |
| Burned-in captions | `build_vo_reels.py` only builds a still-image reel. It needs a variant that lays the same captions over the generated clip. Not started: wait until a clip exists to size it against. |
| Dates | The pack's windows (Wed 16 to Mon 21 Dec) cannot all be met. Nothing is scheduled, so nothing needs cancelling. Re-date after the clips exist. |

## Production spec (proposed)

- **Model:** Higgsfield Intone. One character image plus one voice recording in, a talking-head clip out. 9:16, up to 30 s. How well it lip-syncs Thai is **untested**; run one clip and look before making six.
- **Character image:** `brand-kit/photography/lexis-02-portrait-black-speaking.jpg`. It is the same look as the website clip (teal top, dark background). The cream-background portrait used for the narrator reel is a different setting and should not be used.
- **Length:** 15 to 20 s each, which the scripts below are cut to. Piece 6's narrator take ran 22.3 s.
- **Disclosure:** every clip says it in words in the first line ("คู่สนทนาเสมือน") and carries a small persistent on-screen label, "LEXIS · คู่สนทนาเสมือน". A photorealistic face speaking in first person must never be left to imply a human (`HeroVideo.jsx` records this as a standing decision). Post captions keep "LEXIS คู่สนทนาเสมือนสำหรับฝึกพูด" as in batch 3.
- **Trial line:** minutes and "no card" come from `facts.js` (`TRIAL.minutes`, `cardRequired`). It is spoken as "สิบห้านาที", so if the trial length changes every clip here is stale.

## Voice: the owner's call

1. **Record LEXIS's real voice.** The owner captures the app speaking each script (the `marin` voice, in Thai), and that audio drives the clips. Closest to what users hear. Needs the owner's login, and I do not know how the app handles a scripted line like this.
2. **Clone the website clip's voice.** I can pull its audio as the reference, and Higgsfield has a create-voice flow that needs the owner to upload a sample in its widget. Its Thai quality is unknown.
3. **A new Thai voice in ElevenLabs, designed to sound like her** (warm, calm, female, slightly slow). Works with the tools I have, but it will not be the `marin` voice.

Whichever is chosen, it should be used for all six, so the feed has one LEXIS and not two.

## Scripts, first person

Register is taken from the Thai captions of the website clip: "ฉัน", "ค่ะ/นะคะ", "คุณ". Audio tags are the same ones batch 3 used. Each line is about 55 to 65 Thai words, aimed at 15 to 19 s.

Checklist for each: [ ] read by a native Thai speaker. None has been.

### 1. `th-7eleven`

> [warmly] ฉัน LEXIS คู่สนทนาเสมือนค่ะ [short pause] ยืนอยู่ในเซเว่น แล้วนักท่องเที่ยวถามว่า "Where's the sunscreen?"
> [short pause] ชี้ได้ แต่พูดไม่ออกใช่ไหมคะ? ตอบแค่นี้ก็พอค่ะ "It's just over there, by the door."
> [short pause] มาซ้อมพูดกับฉันก่อนเจอของจริงนะคะ [excited] ทดลองฟรีสิบห้านาที ไม่ต้องผูกบัตรค่ะ

### 2. `th-grab`

> [warmly] ฉัน LEXIS คู่สนทนาเสมือนค่ะ [short pause] ขับแกร็บอยู่ แล้วผู้โดยสารเป็นชาวต่างชาติ ทักว่าอะไรดีคะ? "Hi! Going to Silom, right?"
> [short pause] ถึงที่หมายแล้วก็บอกว่า "Here we are. Have a nice day!"
> [short pause] มาซ้อมพูดกับฉันก่อนรับงานถัดไปนะคะ [excited] ทดลองฟรีสิบห้านาที ไม่ต้องผูกบัตรค่ะ

### 3. `th-coffee`

> [warmly] ฉัน LEXIS คู่สนทนาเสมือนค่ะ [short pause] ลูกค้าต่างชาติเดินเข้าร้านกาแฟ แล้วสั่งว่า "Can I get an iced latte, less sweet?"
> [short pause] ฟังออก แต่ถามกลับไม่ถูกใช่ไหมคะ? ลองพูดว่า "Sure! For here or to go?"
> [short pause] มาซ้อมพูดกับฉันก่อนเปิดร้านนะคะ [excited] ทดลองฟรีสิบห้านาที ไม่ต้องผูกบัตรค่ะ

### 4. `th-directions`

> [warmly] ฉัน LEXIS คู่สนทนาเสมือนค่ะ [short pause] นักท่องเที่ยวหลงทาง เดินมาถามว่า "Excuse me, how do I get to the BTS?"
> [short pause] รู้ทาง แต่อธิบายไม่ถูกใช่ไหมคะ? ตอบว่า "Go straight, then turn left at the corner."
> [short pause] มาซ้อมพูดกับฉันก่อนเจอคำถามต่อไปนะคะ [excited] ทดลองฟรีสิบห้านาที ไม่ต้องผูกบัตรค่ะ

### 5. `th-colleague`

> [warmly] ฉัน LEXIS คู่สนทนาเสมือนค่ะ [short pause] เจอเพื่อนร่วมงานต่างชาติหน้าลิฟต์ เขาถามว่า "How was your weekend?"
> [short pause] ตอบแค่ "Good" แล้วก็เงียบใช่ไหมคะ? [chuckles] ลองต่ออีกนิดค่ะ "Good! I went to the beach. How about you?"
> [short pause] มาซ้อมคุยเล่นกับฉันก่อนเจอกันวันจันทร์นะคะ [excited] ทดลองฟรีสิบห้านาที ไม่ต้องผูกบัตรค่ะ

### 6. `th-grammar-freeze`

The narrator version ran 22.3 s. This one drops the "meaning, not grammar" second sentence to land under 20 s; the point survives in "คนฟังสนใจความหมาย".

> [warmly] ฉัน LEXIS คู่สนทนาเสมือนค่ะ [short pause] เคยพูดไปครึ่งประโยคแล้วหยุด เพราะกลัวไวยากรณ์ผิดไหมคะ? "Me go yesterday"
> [short pause] ส่วนใหญ่เขาก็เข้าใจนะคะ เพราะคนฟังสนใจความหมาย [short pause] แก้ทีละนิดก็พอค่ะ "I went yesterday."
> [short pause] มาซ้อมพูดกับฉันนะคะ [excited] ทดลองฟรีสิบห้านาที ไม่ต้องผูกบัตรค่ะ

## Words for the native reader to look at first

- "คู่สนทนาเสมือน" as the first thing she says: natural, or too stiff for a greeting?
- "ใช่ไหมคะ?" as a repeated tag across five scripts: warm, or too uniform?
- "ค่ะ" and "นะคะ" density: right for a friendly, calm persona, or too much?
- Piece 6's "ส่วนใหญ่เขาก็เข้าใจนะคะ" and "จับผิด" (dropped here) from the earlier version.

If the reader changes any wording, the clip must be regenerated, so run the read
**before** spending credits, not after.
