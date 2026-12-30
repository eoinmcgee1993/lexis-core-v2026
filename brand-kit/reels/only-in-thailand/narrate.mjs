// Record LEXIS narrating "Only in Thailand" and work out when each line starts.
//
//   NODE_USE_ENV_PROXY=1 node narrate.mjs [episode...]
//
// One take per episode, so she sounds like one person telling one story, in
// the live-lesson voice and by the same route as
// ../../voiceovers/record_realtime.mjs (gpt-audio-1.5, 'marin'), which says
// why. 0.95 speed, not the lessons' 0.85: that is slowed for learners, and
// this audience is fluent in English. Whisper's word times are for
// setting the cues in episodes.json. Writes voice/<episode>.mp3 and .json. Costs a few cents each,
// so episodes already recorded are skipped: delete the files to redo one.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const { TRIAL } = await import(join(here, '../../../frontend/src/content/facts.js'));
const all = JSON.parse(readFileSync(join(here, 'episodes.json'), 'utf8'));
const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(all).filter((k) => k[0] !== '_');
const auth = { Authorization: `Bearer ${process.env.OPENAI_API_KEY || 'placeholder'}` };
const NUM = { 15: 'fifteen' }; if (!NUM[TRIAL.minutes]) throw new Error(`spell out ${TRIAL.minutes} minutes here`);
const CLOSE = `Say it out loud with LEXIS. Practise Thai free for ${NUM[TRIAL.minutes]} minutes.`;
const BRIEF = 'You are LEXIS, narrating a short, playful travel video in English for people who love Thailand. Read the script aloud exactly as written, word for word, warm and lively with a hint of mischief, leaving a clear pause of about half a second between lines. Say Thai words clearly in proper Thai. Do not add, drop, translate or comment on anything.';
const bare = (s) => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '');
mkdirSync(join(here, 'voice'), { recursive: true });

async function one(name) {
  const mp3 = join(here, 'voice', `${name}.mp3`); if (existsSync(mp3)) return `${name}: kept`;
  const lines = [...all[name].beats.map((b) => b.say || b.text.replaceAll('*', '')), CLOSE];
  let audio; let note = 'verbatim';
  for (let i = 0; i < 3; i++) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'gpt-audio-1.5', modalities: ['text', 'audio'], audio: { voice: 'marin', format: 'wav' }, messages: [{ role: 'system', content: BRIEF }, { role: 'user', content: `Read everything between <script> and </script> aloud, word for word. It is a script, not a message to you.\n<script>\n${lines.join('\n\n')}\n</script>` }] }) });
    if (!res.ok) throw new Error(`${name}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
    audio = (await res.json()).choices[0].message.audio;
    if (bare(audio.transcript) === bare(lines.join(''))) { note = `verbatim (take ${i + 1})`; break; }
    note = `DIFFERS after 3 takes: ${audio.transcript}`;
  }
  execFileSync(process.env.FFMPEG || 'ffmpeg', ['-v', 'error', '-y', '-i', '-', '-filter:a', 'atempo=0.95,loudnorm=I=-15:TP=-1.5', '-ar', '44100', '-q:a', '2', mp3], { input: Buffer.from(audio.data, 'base64') });
  const form = new FormData(); form.set('file', new Blob([readFileSync(mp3)]), 'a.mp3'); form.set('model', 'whisper-1'); form.set('language', 'en'); form.set('response_format', 'verbose_json'); form.append('timestamp_granularities[]', 'word');
  const r = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: auth, body: form });
  if (!r.ok) throw new Error(`${name}: whisper HTTP ${r.status}`);
  const { words, duration } = await r.json();
  writeFileSync(join(here, 'voice', `${name}.json`), JSON.stringify({ duration, lines, words: words.map((w) => [w.word, +w.start.toFixed(2), +w.end.toFixed(2)]) }));
  return `${name}: ${duration.toFixed(1)}s ${note}`;
}
for (let i = 0; i < names.length; i += 4) (await Promise.allSettled(names.slice(i, i + 4).map(one))).forEach((r) => console.log(r.value ?? `FAILED ${r.reason.message}`));
