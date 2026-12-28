#!/usr/bin/env node
//
// Live-call screen tests.  Run:  node frontend/scripts/callTurns.test.mjs
//
// Replays OpenAI Realtime events at src/lib/callTurns.js. The first case is
// the order from a real call on 28 Dec 2026, where the student's words landed
// halfway through LEXIS's reply and cut a Thai word in two.
import {
  NO_REPLY, addLexisText, addTranslation, callFault, replyProgress, reserveStudentLine, setStudentText, spokenLines
} from '../src/lib/callTurns.js';

let pass = 0, fail = 0;
const t = (name, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  ok ? pass++ : fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  got=${JSON.stringify(actual)} want=${JSON.stringify(expected)}`}`);
};
const said = (lines) => spokenLines(lines).map((l) => `${l.speaker}: ${l.text}`);

let lines = addLexisText([], 'm1', 'คุณชื่ออะไรคะ');
lines = reserveStudentLine(lines, 'u1');
t('nothing shown for the student until the words arrive', said(lines), ['lexis: คุณชื่ออะไรคะ']);
lines = addLexisText(lines, 'm2', 'วันนี้อยากฝึกเร');
lines = setStudentText(lines, 'u1', 'My name is Owen.');
lines = addLexisText(lines, 'm2', 'ื่องอะไรคะ');
t('late student words go above the reply, which stays whole', said(lines),
  ['lexis: คุณชื่ออะไรคะ', 'user: My name is Owen.', 'lexis: วันนี้อยากฝึกเรื่องอะไรคะ']);
t('reserving twice adds one line', reserveStudentLine(lines, 'u1').length, 3);
t('a turn nobody could transcribe never shows', said(reserveStudentLine(lines, 'u2')).length, 3);
t('words with no reserved place are still shown', said(setStudentText([], 'u9', 'Hi')), ['user: Hi']);
t('an identical translation is not repeated', addTranslation(lines, 'm1', 'คุณชื่ออะไรคะ?')[0].translation, undefined);
t('a real translation is attached to its own line', addTranslation(lines, 'm1', "What's your name?").map((l) => l.translation ?? null), ["What's your name?", null, null]);

const run = (events) => {
  let reply = NO_REPLY; let shown = null;
  for (const e of events) { const r = replyProgress(reply, e); reply = r.reply; shown = r.show ?? shown; }
  return shown;
};
const ev = (type, id) => (type.startsWith('response.') ? { type, response: { id } } : { type, response_id: id });
const made = ev('response.created', 'r1'), heard = ev('output_audio_buffer.started', 'r1');
const done = ev('response.done', 'r1'), quiet = ev('output_audio_buffer.stopped', 'r1');
t('still speaking after the reply is generated but not finished playing', run([made, heard, done]), 'speaking');
t('listening once the sound ends', run([made, heard, done, quiet]), 'listening');
t('a reply with no sound goes back to listening', run([made, done]), 'listening');
t('interrupting goes back to listening', run([made, heard, ev('output_audio_buffer.cleared', 'r1')]), 'listening');
t('a late "stopped" cannot end the next reply', run([made, heard, done, ev('response.created', 'r2'), quiet]), 'speaking');
t('a late "stopped" says nothing once the student is talking',
  replyProgress(replyProgress({ id: 'r1', generated: true, audible: true }, { type: 'input_audio_buffer.speech_started' }).reply, quiet).show, null);

t('a refused reply is reported',
  callFault({ type: 'response.done', response: { status: 'failed', status_details: { error: { code: 'insufficient_quota', message: 'No credit' } } } }),
  'reply failed: insufficient_quota: No credit');
t('an ordinary reply is not', callFault({ type: 'response.done', response: { status: 'completed' } }), null);
t('an interrupted reply is not', callFault({ type: 'response.done', response: { status: 'cancelled' } }), null);
t('an API error is reported', callFault({ type: 'error', error: { code: 'bad', message: 'x' } }), 'bad: x');
t('cancelling a finished reply is not a fault', callFault({ type: 'error', error: { code: 'response_cancel_not_active' } }), null);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
