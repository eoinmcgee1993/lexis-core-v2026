#!/usr/bin/env node
//
// Tutor instruction tests.  Run:  node backend/test/tutor-voice.test.mjs
//
// Pins that LEXIS is told to speak Thai as a woman in both learning
// directions and on every topic. Lose that paragraph and nothing errors: she
// just goes back to calling herself ผม to Thai customers, which happened in
// five of eight sampled replies before the rule existed (28 Dec 2026).
//
// This checks the instructions, not the model. Extracted from app.mjs by
// source for the reason fair-use.test.mjs gives: importing it starts a server.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.join(here, '..', 'app.mjs'), 'utf8');
const from = src.indexOf('const TOPIC_CURRICULA');
const to = src.indexOf('\n}\n', src.indexOf('function buildTutorInstructions('));
if (from < 0 || to < from) throw new Error('TOPIC_CURRICULA / buildTutorInstructions not found in app.mjs. Renamed?');
const { build, topics } = new Function(`${src.slice(from, to + 2)}\nreturn { build: buildTutorInstructions, topics: TOPIC_KEYS };`)();

let pass = 0, fail = 0;
const t = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`); };

for (const direction of ['en', 'th']) {
  for (const topic of [undefined, ...topics]) {
    const text = build(direction, topic);
    const at = `${direction}/${topic ?? 'just talk'}`;
    t(`${at}: speaks Thai as a woman`, /you are female/.test(text) && text.includes('ค่ะ') && /Never use ผม or ครับ for yourself/.test(text));
    t(`${at}: still teaches a male student ครับ`, /ผม and ครับ for a student who speaks as a man/.test(text));
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
