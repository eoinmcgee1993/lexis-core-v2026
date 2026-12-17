// Record the on-camera reel voice-overs in LEXIS's own voice: OpenAI "marin",
// the voice of her live calls (backend/app.mjs) and of the website's demo lines
// (frontend/src/components/HeroLiveDemo.jsx, which says every new LEXIS clip
// must use this endpoint and voice). The Aom/ElevenLabs takes in lexis-cam/
// were the wrong voice; see brand-kit/voiceovers/README.md "LEXIS's own voice".
//
// Usage:  NODE_USE_ENV_PROXY=1 node brand-kit/voiceovers/record_marin.mjs [key...]
//   writes lexis-cam/vo-marin-<key>.mp3 for each key in
//   lexis-cam/scripts-marin.json, or all of them with no keys. A separate
//   name, so the Aom takes (vo-<key>.mp3) stay for reference as the plan
//   says; point build_lexis_cam.mjs at the marin files when re-timing it.
//
// Auth: no key in this file or the environment. In the cloud session the
// network proxy injects the OpenAI key for api.openai.com, so the request
// carries a placeholder bearer, and the script MUST be run with
// NODE_USE_ENV_PROXY=1: Node's built-in fetch ignores HTTPS_PROXY, goes to
// OpenAI directly without the key, and gets a 401 that looks like a bad key.
// Locally, set OPENAI_API_KEY and it is used.
//
// Facts guard: every script ends on the free-trial line, which must match
// frontend/src/content/facts.js (spoken numbers cannot import facts.js).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const { TRIAL } = await import(join(here, '../../frontend/src/content/facts.js'));
if (TRIAL.minutes !== 15 || TRIAL.cardRequired !== false) {
  throw new Error(`facts.js trial is now ${TRIAL.minutes} min / card ${TRIAL.cardRequired}: rewrite the spoken trial line in scripts-marin.json first`);
}

const scripts = JSON.parse(readFileSync(join(here, 'lexis-cam/scripts-marin.json'), 'utf8'));
const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(scripts).filter((k) => !k.startsWith('_'));

// gpt-4o-mini-tts is the speech model that offers marin and takes delivery
// instructions. The website demo lines' model was not recorded at the time;
// this is the current one. Speed stays 1.0 here rather than the app's 0.85:
// the app is slowed for learners mid-conversation, while a reel has 15-20 s.
const INSTRUCTIONS = 'Speak as a warm, friendly young woman talking straight to camera in a short social video. ' +
  'Natural Thai with polite ending particles, relaxed but upbeat. Say the English quotes in clear, natural English ' +
  'with a short pause before and after each. Encouraging, never salesy.';

for (const key of keys) {
  if (!scripts[key]) throw new Error(`no script for ${key}`);
  const res = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY || 'placeholder'}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'gpt-4o-mini-tts', voice: 'marin', input: scripts[key], instructions: INSTRUCTIONS, response_format: 'mp3' }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${key}: HTTP ${res.status} ${body.slice(0, 300)}`);
  }
  const out = join(here, 'lexis-cam', `vo-marin-${key}.mp3`);
  writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  console.log(`wrote ${out}`);
}
