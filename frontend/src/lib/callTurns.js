// frontend/src/lib/callTurns.js
//
// What the live call screen shows, worked out from OpenAI Realtime's events:
// the conversation lines, and whether LEXIS is still talking. Pure functions
// with no React and no network, so scripts/callTurns.test.mjs can replay an
// event sequence at them.
//
// Lines are keyed by OpenAI's item_id, not by arrival order (28 Dec 2026).
// The student's words are transcribed by a separate model, and the docs say
// that result "may come before or after the Response events". It used to be
// appended whenever it landed, so on a real call it arrived halfway through
// LEXIS's reply: her Thai was cut mid-word into two bubbles, with the
// student's line under a reply that answered it, and only the second half
// was translated. input_audio_buffer.committed carries the same item_id and
// always precedes the reply, so it reserves the student's place, and the
// words fill it in whenever they arrive.

// A reserved line has no text until its transcription lands. Everything that
// shows or sends the conversation goes through this.
export const spokenLines = (lines) => lines.filter((line) => line.text.trim());

export function reserveStudentLine(lines, id) {
  if (!id || lines.some((line) => line.id === id)) return lines;
  return [...lines, { id, speaker: 'user', text: '' }];
}

export function setStudentText(lines, id, text) {
  if (!text) return lines;
  if (id && lines.some((line) => line.id === id)) {
    return lines.map((line) => (line.id === id ? { ...line, text } : line));
  }
  return [...lines, { id, speaker: 'user', text }];
}

export function addLexisText(lines, id, delta) {
  if (!delta) return lines;
  if (id && lines.some((line) => line.id === id)) {
    return lines.map((line) => (line.id === id ? { ...line, text: line.text + delta } : line));
  }
  return [...lines, { id, speaker: 'lexis', text: delta }];
}

// /api/translate repeats a line that is already in the student's language,
// which showed her Thai greeting twice, one under the other.
const bare = (text) => text.replace(/[\s.,!?…"“”']/g, '');
export function addTranslation(lines, id, translation) {
  return lines.map((line) => (
    line.id === id && bare(line.text) !== bare(translation) ? { ...line, translation } : line
  ));
}

// Is LEXIS talking? response.done means the reply has been GENERATED, which
// is seconds before it has finished playing: the screen said "LEXIS is
// listening", with Interrupt greyed out, while she was still mid-sentence.
// output_audio_buffer.stopped is the end of the sound itself. OpenAI has had
// spells of sending it late, so it is matched to its own reply and can never
// end a newer one, and the student speaking drops the reply straight away.
//
// Returns the next state plus `show`: 'speaking', 'listening', or null when
// the screen should stay as it is.
export const NO_REPLY = { id: null, generated: false, audible: false };

export function replyProgress(reply, event) {
  const id = event.response_id ?? event.response?.id ?? null;
  switch (event.type) {
    case 'response.created':
      return { reply: { id, generated: false, audible: false }, show: 'speaking' };
    case 'input_audio_buffer.speech_started':
      return { reply: NO_REPLY, show: null }; // LexisApp's barge-in code sets the screen
    default:
  }
  if (!reply.id || id !== reply.id) return { reply, show: null };
  switch (event.type) {
    case 'output_audio_buffer.started':
      return { reply: { ...reply, audible: true }, show: 'speaking' };
    case 'response.done':
      return { reply: { ...reply, generated: true }, show: reply.audible ? null : 'listening' };
    case 'output_audio_buffer.stopped':
    case 'output_audio_buffer.cleared':
      return { reply: NO_REPLY, show: 'listening' };
    default:
      return { reply, show: null };
  }
}

// Why a call went quiet, as text for the error log, or null when nothing is
// wrong. Both cases were ignored until 28 Dec 2026: a reply OpenAI refused
// (out of credit, rate limited) left her silent with nothing logged.
// Cancelling a reply that has already finished is a documented no-op and
// happens on ordinary interruptions, so that one is not a fault.
export function callFault(event) {
  if (event.type === 'error') {
    if (event.error?.code === 'response_cancel_not_active') return null;
    return `${event.error?.code || event.error?.type || 'error'}: ${event.error?.message || 'no message'}`;
  }
  if (event.type === 'response.done' && event.response?.status === 'failed') {
    const error = event.response.status_details?.error;
    return `reply failed: ${error?.code || error?.type || 'unknown'}: ${error?.message || 'no message'}`;
  }
  return null;
}
