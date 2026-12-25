// frontend/src/components/InstallPrompt.jsx
//
// "Add LEXIS to your home screen" bar for phone visitors (owner, 19 Dec
// 2026). The site already shipped a web app manifest (site.webmanifest,
// display: standalone, start_url /app) but nothing ever invited anyone to
// install it.
//
// When it shows (the owner picked "after a short visit"):
// - phones only (coarse pointer and a narrow screen), never when LEXIS is
//   already running as an installed app;
// - after 20 s on the site, or straight away on a second visit;
// - dismissing hides it for 14 days. Storage is a convenience: if
//   localStorage throws (private mode), the bar simply shows on the timer.
//
// How it installs differs by platform, and the bar says so plainly:
// - Chrome/Edge/Samsung on Android fire `beforeinstallprompt`; we hold the
//   event and the button opens the browser's own install sheet.
// - iPhone/iPad have no install API at all, so the bar shows the two taps:
//   Share, then "Add to Home Screen".
// - Any other phone browser that never fires the event gets the menu
//   instruction instead of a dead button.
//
// Counting installs. Only Chromium fires `appinstalled`; Safari fires
// nothing when someone follows the Share steps, so counting that event
// alone would read every iPhone install as a miss (Codex review on PR #162).
// The cross-browser signal is the first launch in standalone mode, so that
// is counted too, once per device. The INSTALLED_KEY flag stops Android
// counting the same install twice (the event, then the first launch: they
// share storage there). An iPhone home-screen app has its own storage, so
// it counts its first launch exactly once.
//
// Styling follows scripts/design/lexis-visual-system.md: canvas surface,
// ink text, amber only on the one action. No card, no icon standing in for
// a word. Her face sits beside the title: she is who the visitor will
// talk to, which is what the bar is selling.
import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { trackEvent } from '../lib/analytics';

const DISMISS_KEY = 'lexis-install-dismissed-at';
const VISITS_KEY = 'lexis-visits';
const INSTALLED_KEY = 'lexis-install-counted';
const DISMISS_DAYS = 14;
const DELAY_MS = 20000;

const TEXT = {
  en: {
    title: 'Get LEXIS on your home screen',
    sub: 'Opens like an app, one tap to start talking.',
    install: 'Add to home screen',
    ios: <>Tap <b>Share</b> (the square with an arrow), then <b>Add to Home Screen</b>.</>,
    other: <>Open your browser menu (three dots), then <b>Add to Home screen</b>.</>,
    close: 'Not now',
  },
  th: {
    title: 'เพิ่ม LEXIS ไว้บนหน้าจอโฮม',
    sub: 'เปิดได้เหมือนแอป แตะครั้งเดียวก็เริ่มคุยได้เลย',
    install: 'เพิ่มไปที่หน้าจอโฮม',
    ios: <>แตะ <b>แชร์</b> (สี่เหลี่ยมมีลูกศร) แล้วเลือก <b>เพิ่มไปยังหน้าจอโฮม</b></>,
    other: <>เปิดเมนูเบราว์เซอร์ (จุดสามจุด) แล้วเลือก <b>เพิ่มไปที่หน้าจอหลัก</b></>,
    close: 'ไว้ทีหลัง',
  },
};

function store(fn, fallback) {
  try { return fn(window.localStorage); } catch { return fallback; }
}

function isInstalled() {
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function isPhone() {
  return window.matchMedia?.('(pointer: coarse)').matches && window.innerWidth < 768;
}

// Not over the sign-in form or the video studio: both are mid-task.
function isExcluded(path) {
  return /^\/(auth|studio)/.test(path);
}

function countInstall(lang, via) {
  if (store((s) => s.getItem(INSTALLED_KEY), null)) return;
  store((s) => s.setItem(INSTALLED_KEY, '1'));
  trackEvent('app_installed', { lang, via });
}

function isIOS() {
  const ua = window.navigator.userAgent;
  // iPadOS reports itself as a Mac; a touch-capable "Mac" is an iPad.
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && window.navigator.maxTouchPoints > 1);
}

// `path` comes from the router (App.jsx RouteController) and changes on
// every client-side navigation; window.location read once at mount did not.
export default function InstallPrompt({ path = '/' }) {
  const [visible, setVisible] = useState(false);
  const [deferred, setDeferred] = useState(null);
  const lang = path.startsWith('/th') ? 'th' : 'en';
  const t = TEXT[lang];
  // The timer outlives navigation, so it checks the page it lands on, not
  // the one the visit started on.
  const pathRef = useRef(path);
  pathRef.current = path;

  useEffect(() => {
    if (isInstalled()) {
      countInstall(pathRef.current.startsWith('/th') ? 'th' : 'en', 'standalone');
      return undefined;
    }
    if (!isPhone()) return undefined;

    const dismissedAt = Number(store((s) => s.getItem(DISMISS_KEY), 0)) || 0;
    if (Date.now() - dismissedAt < DISMISS_DAYS * 864e5) return undefined;

    const visits = (Number(store((s) => s.getItem(VISITS_KEY), 0)) || 0) + 1;
    store((s) => s.setItem(VISITS_KEY, String(visits)));

    const onBeforeInstall = (e) => { e.preventDefault(); setDeferred(e); };
    const onInstalled = () => {
      setVisible(false);
      countInstall(pathRef.current.startsWith('/th') ? 'th' : 'en', 'browser');
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    // On an excluded page when the timer fires, wait and try again rather
    // than showing over it or giving up for the whole visit.
    let timer;
    const show = () => {
      if (isExcluded(pathRef.current)) { timer = setTimeout(show, 5000); return; }
      setVisible(true);
      trackEvent('install_prompt_shown', { lang: pathRef.current.startsWith('/th') ? 'th' : 'en' });
    };
    timer = setTimeout(show, visits > 1 ? 1500 : DELAY_MS);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  // Already showing and the visitor moves on to /auth or /studio: hide it
  // there, bring it back if they leave.
  if (!visible || isExcluded(path)) return null;

  const dismiss = () => {
    store((s) => s.setItem(DISMISS_KEY, String(Date.now())));
    setVisible(false);
  };

  const install = async () => {
    if (!deferred) return;
    deferred.prompt();
    const { outcome } = await deferred.userChoice.catch(() => ({ outcome: 'dismissed' }));
    setDeferred(null);
    if (outcome === 'accepted') setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label={t.title}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-lexis-ink/10 bg-lexis-canvas/95 backdrop-blur px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(30,41,59,0.08)]"
    >
      <div className="mx-auto max-w-6xl flex items-start gap-3">
        {/* Her face, not the logo (owner, 19 Dec 2026: the mark is a letter,
            her face goes where she is the one talking). Decorative: the
            title already names LEXIS. Crop made by generate_app_icons.mjs. */}
        <img
          src="/avatar/lexis-face.jpg"
          alt=""
          width="44"
          height="44"
          className="flex-none w-11 h-11 rounded-full border-[3px] border-teal-600 object-cover"
        />
        <div className="flex-1 min-w-0">
          <p className="font-display font-semibold text-lexis-ink text-base leading-snug">{t.title}</p>
          <p className="text-sm text-lexis-ink/70 mt-0.5">
            {deferred ? t.sub : isIOS() ? t.ios : t.other}
          </p>
          {deferred && (
            <button
              type="button"
              onClick={install}
              className="mt-2 inline-flex items-center rounded-full bg-lexis-action px-4 py-2 text-sm font-semibold text-lexis-ink"
            >
              {t.install}
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t.close}
          className="-mr-1 p-2 text-lexis-ink/60 hover:text-lexis-ink"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
