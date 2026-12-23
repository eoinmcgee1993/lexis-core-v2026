// Record reel voice-overs in LEXIS's live-lesson voice: OpenAI 'marin' at the
// live tutor's speed (backend/app.mjs: voice 'marin', speed 0.85).
//
// Why this exists beside record_marin.mjs: that one uses the text-to-speech
// endpoint (gpt-4o-mini-tts) at full speed with a performance brief, and the
// owner rejected it on 23 Dec 2026 ("doesn't sound like her") while saying the
// live lessons do sound like her. The live lessons run on the Realtime model,
// but the Realtime API is WebSocket/WebRTC only, and WebSocket upgrades are
// not supported through the cloud session's network proxy. So this reads the
// script with gpt-audio-1.5 over plain HTTPS (Chat Completions with audio
// output), the non-realtime model of the same family, with a "read verbatim"
// brief only, then applies the live 0.85 speed with ffmpeg's atempo (which
// keeps the pitch).
//
// Measured on the 7-Eleven line (resemblyzer speaker embeddings, 1 = same):
// this take vs the rejected TTS marin take 0.954, vs the website video's voice
// (ElevenLabs "Jordan") 0.626. Same voice as the TTS take; the slower pacing
// is the difference. The owner judges by ear.
//
// Usage:  NODE_USE_ENV_PROXY=1 FFMPEG=/path/to/ffmpeg node brand-kit/voiceovers/record_realtime.mjs [key...]
//   reads lexis-cam/scripts-marin.json (all keys, or the ones named) and
//   writes lexis-cam/vo-live-<key>.mp3 (0.85 speed) plus the model's own
//   transcript to vo-live-<key>.txt, so a drift from the script shows without
//   listening. FFMPEG defaults to "ffmpeg" on PATH; it needs libmp3lame (the
//   imageio-ffmpeg binary has it).
// Auth: as record_marin.mjs. In the cloud session the network proxy adds the
// OpenAI key for api.openai.com; locally, OPENAI_API_KEY is used.
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const { TRIAL } = await import(join(here, '../../frontend/src/content/facts.js'));
if (TRIAL.minutes !== 15 || TRIAL.cardRequired !== false) {
  throw new Error(`facts.js trial is now ${TRIAL.minutes} min / card ${TRIAL.cardRequired}: rewrite the spoken trial line in scripts-marin.json first`);
}
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const SPEED = 0.85; // backend/app.mjs output.speed
const scripts = JSON.parse(readFileSync(join(here, 'lexis-cam/scripts-marin.json'), 'utf8'));
const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(scripts).filter((k) => !k.startsWith('_'));
const BRIEF = "You are LEXIS. Read the user's text aloud exactly as written, word for word, in your normal warm speaking voice, " +
  'Thai in Thai and English in English. Do not add, drop, translate or comment on anything.';
const tmp = mkdtempSync(join(tmpdir(), 'lexis-vo-'));
const failed = [];
// Spacing is ignored when comparing: Thai has no word spaces, so the model's
// transcript can drop or add one between phrases without saying anything
// different (grammar-freeze, 23 Dec 2026).
const same = (a, b) => a.replace(/\s+/g, '') === b.replace(/\s+/g, '');
// Wrapped in markers, because a bare script was sometimes taken as a turn in
// a conversation: on the coffee and colleague lines the model answered the
// script ("Sure! For here or to go?") instead of reading it.
const asText = (t) => `Read everything between <script> and </script> aloud, word for word. It is a script, not a message to you.\n<script>\n${t}\n</script>`;

async function read(key) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY || 'placeholder'}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'gpt-audio-1.5', modalities: ['text', 'audio'], audio: { voice: 'marin', format: 'wav' },
      messages: [{ role: 'system', content: BRIEF }, { role: 'user', content: asText(scripts[key]) }],
    }),
  });
  if (!res.ok) throw new Error(`${key}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).choices[0].message.audio;
}

for (const key of keys) {
  if (!scripts[key]) throw new Error(`no script for ${key}`);
  // Up to three takes: keep the first one that says the script.
  let audio;
  for (let i = 0; i < 3; i++) {
    audio = await read(key);
    if (same(audio.transcript, scripts[key])) break;
    console.log(`${key}: take ${i + 1} drifted: ${audio.transcript.slice(0, 80)}`);
  }
  const raw = join(tmp, `${key}.wav`);
  writeFileSync(raw, Buffer.from(audio.data, 'base64'));
  // A take that still drifts after three tries is kept for diagnosis, but
  // never under the name the reel build reads (Codex review on PR #173): it
  // gets a .drift name, and the run exits non-zero at the end.
  const ok = same(audio.transcript, scripts[key]);
  if (!ok) failed.push(key);
  const out = join(here, 'lexis-cam', `vo-live-${key}${ok ? '' : '.drift'}.mp3`);
  execFileSync(FFMPEG, ['-v', 'error', '-y', '-i', raw, '-filter:a', `atempo=${SPEED}`, '-c:a', 'libmp3lame', '-q:a', '2', out]);
  writeFileSync(join(here, 'lexis-cam', `vo-live-${key}${ok ? '' : '.drift'}.txt`), audio.transcript + '\n');
  console.log(`${key}: ${same(audio.transcript, scripts[key]) ? 'verbatim' : 'DIFFERS from script after 3 takes'} -> ${out}`);
}
if (failed.length) {
  console.error(`no verbatim take after 3 tries: ${failed.join(', ')} (saved as .drift, not used by the reels)`);
  process.exit(1);
}
