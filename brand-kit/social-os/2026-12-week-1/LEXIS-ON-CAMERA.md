# Rebuild: all six reels with LEXIS on camera (15–16 Dec 2026)

Why: the owner watched piece 6 and said it does not sound like LEXIS and is a
still image. Both are true of all six pieces. The batch-3 format
(`brand-kit/voiceovers/build_vo_reels.py`) is a still portrait with a slow
push-in, and the voice is an ElevenLabs narrator talking about LEXIS in the
third person. In the app, LEXIS is OpenAI's `marin` voice at 0.85 speed
(`backend/app.mjs`), and on the site she speaks in first person on camera
(`frontend/public/marketing/lexis-intro-hero.mp4`).

The owner then supplied two "LEXIS reads the ad" clips as the reference
(Digital Renaissance's hiring ad: a "voice call" card, her face lip-synced, a
"Virtual conversation partner" label, a waveform, caption pills, cards that
change as she speaks). This rebuild uses that layout in LEXIS's own palette.

The narrator reels (`lexis-vo-reel-th-*.mp4`) stay in the repo but are not to be
posted unless the owner says so.

## Update, 24 Dec: finished, waiting for the owner to watch them

The six `brand-kit/voiceovers/lexis-cam-th-*.mp4` are now the version to post.

- **Voice:** the live-lesson voice (marin at 0.85, `record_realtime.mjs`),
  chosen by the owner on 23 Dec.
- **Lip-sync:** HeyGen Avatar 6 Turbo in ElevenLabs. The owner watched the
  7-Eleven test and said the lips match. The other five cost 16,362 credits.
- **"25 minutes":** in the grammar take the trial line was heard as 25 minutes
  by two speech models. `swap_trial_line.py` replaced it with a clean take of
  the same words. Grab and coffee got the same treatment as a precaution. All
  three now read as 15 in 18 out of 18 checks (three models, clip and whole
  file).
- **On screen:** Thai captions, the English line, and its meaning in Thai.
- **Not checked by a Thai speaker:** the voice, the captions and the new Thai
  meanings.
- **Posting:** switch on TikTok's AI-generated label and "Your brand" on every
  one. Nothing is scheduled.

## Update, 17 Dec: the voice is marin, not Aom

The owner listened to the Aom reels and said the voice and the lip-sync were
both off. Tracing it: LEXIS's live calls and the website's demo lines are
OpenAI **marin**; the hero video is ElevenLabs "Jordan"; Aom was never her
voice (`brand-kit/voiceovers/README.md`, "LEXIS's own voice"). The owner chose
marin. The card also no longer says "Virtual conversation partner"; disclosure
moves to TikTok's AI-generated label at posting.

- **Scripts:** `brand-kit/voiceovers/lexis-cam/scripts-marin.json`. Same six
  scenes, first person, opening "สวัสดีค่ะ ฉันชื่อเล็กซิส" with no virtual line,
  trimmed toward 15-20 s.
- **Recording:** `NODE_USE_ENV_PROXY=1 node brand-kit/voiceovers/record_marin.mjs`,
  which writes `lexis-cam/vo-marin-<key>.mp3` and leaves the Aom takes alone.
  Blocked on 17 Dec: the OpenAI organisation the saved key bills ("new") has
  no credits.
- **After recording:** the caption cue times in `build_lexis_cam.mjs` are
  the Aom takes' and must be re-timed to the new audio (OpenAI's speech
  endpoint returns no word timings, so take them from a local Whisper run).
- **Lip-sync:** MuseTalk on CPU measured as not tracking the voice (mouth vs
  audio correlation about 0.15, offset varying per clip), so it is not to be
  reused. Next to try: ElevenLabs lip-sync on one reel, cost shown first.

The Aom takes stay in the repo for reference and must not be used. The reels
built from them were replaced on 24 Dec.

## Status, 16 Dec (superseded above)

| Step | State |
|---|---|
| First-person scripts | Written by Claude, not read by a native Thai speaker. **The owner waived the native read on 16 Dec 2026.** |
| Voice | Done: Aom ("Aom - Gentle, Confident, Smooth", ElevenLabs eleven_v4), one take each, flow `SCUhRRRwhRNNXLOQm8Xt`. **1,948 credits.** Aom is the repo's Thai voice for LEXIS (`brand-kit/voiceovers/README.md`, `dr-hiring/README.md`); the narrator piece 6 had used Malee, which was a mistake. |
| Lip-sync | Free, on CPU, using her real website footage: see `brand-kit/voiceovers/LIPSYNC-SETUP.md`. About 17 to 20 min per clip. |
| Layout and captions | `brand-kit/voiceovers/build_lexis_cam.mjs`, in `lexis-cam/`. |
| Thai pronunciation | **Not verified by a person.** See "What was checked" below. |
| Dates | The Wed 16 to Mon 21 Dec windows in `CAPTIONS.md` cannot all be met. Nothing is scheduled. Re-date once the reels are approved. |

**Length:** each take runs 21.5 to 23.6 s, not the 15 to 19 s I estimated when I wrote the scripts. The reference clips run 38 s, so this is probably fine, but it is over the pack's 15 to 20 s spec. Shortening any of them means cutting a sentence and re-recording (about 320 credits each).

## What was checked, and what was not

- **English lines:** all 13 transcribed correctly by a local Whisper (small) run on the cut-out lines. One place name differs: "Silom" came back as "Salom" in `th-grab`, which may be Whisper or may be Aom's pronunciation. Listen for it.
- **Tags:** no `[warmly]`, `[excited]`, `[short pause]` or `[chuckles]` text appears in any transcript, and the same Whisper run heard the opening sentence and the closing trial line on every take where it ran cleanly. So the tags were not read aloud.
- **Thai middle sentences:** Whisper-small is weak at Thai, garbled several, and looped on `th-colleague`. This check cannot confirm that Aom says the Thai middle sections correctly. **Only a native speaker can.**
- **Lip timing:** judged by eye on one 8 s test; a mouth-motion/loudness correlation could not tell the output from untouched footage. The owner has to watch each reel.
- ElevenLabs' own "transcription" of its own takes only echoes the text it was asked to say, so it is not used as a check.

## Scripts, first person, as recorded

Register is taken from the Thai captions of the website clip: "ฉัน", "ค่ะ/นะคะ", "คุณ". The name is spoken as "เล็กซิส" (the batch-3 convention) and written LEXIS on screen. Each opens with the disclosure in words, and the card carries "คู่สนทนาเสมือน · Virtual conversation partner" the whole time.

Native read: waived by the owner, 16 Dec 2026. None of these has been read by a Thai speaker.

### 1. `th-7eleven` (21.8 s)

> [warmly] ฉันชื่อเล็กซิส เป็นคู่สนทนาเสมือนค่ะ [short pause] ยืนอยู่ในเซเว่น แล้วนักท่องเที่ยวถามว่า "Where's the sunscreen?"
> [short pause] ชี้ได้ แต่พูดไม่ออกใช่ไหมคะ? ตอบแค่นี้ก็พอค่ะ "It's just over there, by the door."
> [short pause] มาซ้อมพูดกับฉันก่อนเจอของจริงนะคะ [excited] ทดลองฟรีสิบห้านาที ไม่ต้องผูกบัตรค่ะ

### 2. `th-grab` (21.5 s)

> [warmly] ฉันชื่อเล็กซิส เป็นคู่สนทนาเสมือนค่ะ [short pause] ขับแกร็บอยู่ แล้วผู้โดยสารเป็นชาวต่างชาติ ทักว่าอะไรดีคะ? "Hi! Going to Silom, right?"
> [short pause] ถึงที่หมายแล้วก็บอกว่า "Here we are. Have a nice day!"
> [short pause] มาซ้อมพูดกับฉันก่อนรับงานถัดไปนะคะ [excited] ทดลองฟรีสิบห้านาที ไม่ต้องผูกบัตรค่ะ

### 3. `th-coffee` (22.4 s)

> [warmly] ฉันชื่อเล็กซิส เป็นคู่สนทนาเสมือนค่ะ [short pause] ลูกค้าต่างชาติเดินเข้าร้านกาแฟ แล้วสั่งว่า "Can I get an iced latte, less sweet?"
> [short pause] ฟังออก แต่ถามกลับไม่ถูกใช่ไหมคะ? ลองพูดว่า "Sure! For here or to go?"
> [short pause] มาซ้อมพูดกับฉันก่อนเปิดร้านนะคะ [excited] ทดลองฟรีสิบห้านาที ไม่ต้องผูกบัตรค่ะ

### 4. `th-directions` (23.6 s)

> [warmly] ฉันชื่อเล็กซิส เป็นคู่สนทนาเสมือนค่ะ [short pause] นักท่องเที่ยวหลงทาง เดินมาถามว่า "Excuse me, how do I get to the BTS?"
> [short pause] รู้ทาง แต่อธิบายไม่ถูกใช่ไหมคะ? ตอบว่า "Go straight, then turn left at the corner."
> [short pause] มาซ้อมพูดกับฉันก่อนเจอคำถามต่อไปนะคะ [excited] ทดลองฟรีสิบห้านาที ไม่ต้องผูกบัตรค่ะ

### 5. `th-colleague` (23.2 s)

> [warmly] ฉันชื่อเล็กซิส เป็นคู่สนทนาเสมือนค่ะ [short pause] เจอเพื่อนร่วมงานต่างชาติหน้าลิฟต์ เขาถามว่า "How was your weekend?"
> [short pause] ตอบแค่ "Good" แล้วก็เงียบใช่ไหมคะ? [chuckles] ลองต่ออีกนิดค่ะ "Good! I went to the beach. How about you?"
> [short pause] มาซ้อมคุยเล่นกับฉันก่อนเจอกันวันจันทร์นะคะ [excited] ทดลองฟรีสิบห้านาที ไม่ต้องผูกบัตรค่ะ

### 6. `th-grammar-freeze` (22.8 s)

> [warmly] ฉันชื่อเล็กซิส เป็นคู่สนทนาเสมือนค่ะ [short pause] เคยพูดไปครึ่งประโยคแล้วหยุด เพราะกลัวไวยากรณ์ผิดไหมคะ? "Me go yesterday"
> [short pause] ส่วนใหญ่เขาก็เข้าใจนะคะ เพราะคนฟังสนใจความหมาย [short pause] แก้ทีละนิดก็พอค่ะ "I went yesterday."
> [short pause] มาซ้อมพูดกับฉันนะคะ [excited] ทดลองฟรีสิบห้านาที ไม่ต้องผูกบัตรค่ะ

## Words for the native reader to look at first

- "ฉันชื่อเล็กซิส เป็นคู่สนทนาเสมือนค่ะ" as the first thing she says: natural, or too stiff? (The website clip's Thai captions say "ฉันชื่อ LEXIS" and "ฉันคือคู่สนทนาด้วยเสียงของคุณ"; "เสมือน" is the disclosure word the batch-3 captions already use.)
- "ใช่ไหมคะ?" as a repeated tag across four scripts: warm, or too uniform?
- "ค่ะ" and "นะคะ" density: right for a friendly, calm persona, or too much?
- "เล็กซิส" as the spoken form of the name.
- Piece 6's "ส่วนใหญ่เขาก็เข้าใจนะคะ".

If the reader changes any wording, that clip must be re-recorded and re-lip-synced, so the read matters most **before** anything is posted.

## What it still needs

1. The owner watching each reel for lip timing.
2. Re-dating the pack, then scheduling only after "linked".
