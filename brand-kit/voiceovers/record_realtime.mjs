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

for (const key of keys) {
  if (!scripts[key]) throw new Error(`no script for ${key}`);
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY || 'placeholder'}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'gpt-audio-1.5', modalities: ['text', 'audio'], audio: { voice: 'marin', format: 'wav' },
      messages: [{ role: 'system', content: BRIEF }, { role: 'user', content: scripts[key] }],
    }),
  });
  if (!res.ok) throw new Error(`${key}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
  const { audio } = (await res.json()).choices[0].message;
  const raw = join(tmp, `${key}.wav`);
  writeFileSync(raw, Buffer.from(audio.data, 'base64'));
  const out = join(here, 'lexis-cam', `vo-live-${key}.mp3`);
  execFileSync(FFMPEG, ['-v', 'error', '-y', '-i', raw, '-filter:a', `atempo=${SPEED}`, '-c:a', 'libmp3lame', '-q:a', '2', out]);
  writeFileSync(join(here, 'lexis-cam', `vo-live-${key}.txt`), audio.transcript + '\n');
  console.log(`${key}: ${audio.transcript === scripts[key] ? 'verbatim' : 'DIFFERS from script'} -> ${out}`);
}
