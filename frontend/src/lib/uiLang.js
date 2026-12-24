// frontend/src/lib/uiLang.js
//
// Which language the signed-in screens are WRITTEN in (24 Dec 2026).
//
// The marketing pages get this from the URL (/th/...). /auth and /app have
// one URL each, and until now they were English only: a visitor read the
// whole pitch in Thai, tapped the button, and landed on an English form.
//
// Not the same thing as LexisApp's `lexis_target_language`, which is the
// language being LEARNED. Someone learning Thai reads English, and most
// people learning English read Thai, so one cannot stand in for the other.
//
// Order: what this device chose, then the browser's own language, then
// English. A visit to an English page only counts as a choice if a language
// was already stored: '/' is where Google sends everyone, so a Thai phone
// opening it has not asked for English.
const KEY = 'lexis_ui_lang';

// Survives in memory when localStorage throws (private mode), so the choice
// still holds from /th to /auth within one visit.
let current = null;

function read() {
  if (current) return current;
  try {
    const stored = window.localStorage.getItem(KEY);
    if (stored === 'th' || stored === 'en') return stored;
  } catch { /* fall through */ }
  return null;
}

export function getUiLang() {
  return read() || (/^th\b/i.test(window.navigator.language || '') ? 'th' : 'en');
}

export function setUiLang(lang) {
  current = lang === 'th' ? 'th' : 'en';
  try { window.localStorage.setItem(KEY, current); } catch { /* memory only */ }
}

// Called by the router on every path change. Paths with no Thai twin (/auth,
// /app, the legal pages) say nothing about what the visitor reads.
export function rememberPathLang(path) {
  if (path === '/th' || path.startsWith('/th/')) setUiLang('th');
  else if (read() && (path === '/' || path === '/pricing' || path === '/community' || path.startsWith('/practice/'))) setUiLang('en');
}
