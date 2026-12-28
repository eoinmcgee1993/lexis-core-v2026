// frontend/src/pages/LexisApp.jsx — Reconciled Commercial WebRTC Client
//
// v2026.4: restructured from one always-rendered screen into an explicit
// four-stage flow — welcome → topics → live → feedback — per
// scripts/design/lexis-visual-system.md. This file keeps owning the WebRTC
// session lifecycle end to end (unchanged in substance from v2026.3) and
// the `stage` state machine that decides which of the four stage
// components (frontend/src/components/stages/) is on screen; the stage
// components themselves are pure presentation.
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import WelcomeStage from '../components/stages/WelcomeStage';
import TopicStage from '../components/stages/TopicStage';
import LiveStage from '../components/stages/LiveStage';
import FeedbackStage from '../components/stages/FeedbackStage';
import HistoryStage from '../components/stages/HistoryStage';
import { useSeo } from '../lib/useSeo';
import { trackEvent } from '../lib/analytics';
import { reportError } from '../lib/errorReporting';
import { JAW_ANALYSER, analyseFrame, createJawTracker, emptyVisemes } from '../lib/visemes';
import {
  NO_REPLY, addLexisText, addTranslation, callFault, replyProgress, reserveStudentLine, setStudentText, spokenLines
} from '../lib/callTurns';

import { hasLiveAccess } from '../lib/entitlement';
import { APP_TEXT } from '../content/appText';
import { getUiLang, setUiLang } from '../lib/uiLang';

// True when two mouth frames differ enough to be worth a re-render.
//
// 1/256 is below what a viewer can see on a 320px face and well above the
// float noise that makes two visually identical frames compare unequal, so
// it collapses silence to zero renders without ever holding back a shape
// change that is actually visible.
const MOUTH_EPSILON = 1 / 256;
function mouthChanged(prev, next) {
  if (!prev || !next) return true;
  if (Math.abs((prev.openness || 0) - (next.openness || 0)) > MOUTH_EPSILON) return true;
  if (prev.jaw !== next.jaw) return true; // already rounded where it is read
  const a = prev.visemes || {};
  const b = next.visemes || {};
  for (const key of Object.keys(b)) {
    if (Math.abs((a[key] || 0) - (b[key] || 0)) > MOUTH_EPSILON) return true;
  }
  return false;
}

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

// Which language the student is learning ('en' = Thai speaker learning
// English, the original product; 'th' = English speaker learning Thai).
// Persisted locally (not in the Supabase profile — this is a per-device
// practice preference, not account state) so returning on the same device
// doesn't reset it every session. backend/app.mjs defaults to 'en' for any
// missing/unrecognized value, matching this key's absence on first visit.
const TARGET_LANGUAGE_STORAGE_KEY = 'lexis_target_language';

// A dropped WebRTC connection reports connectionState 'disconnected' before
// (if ever) reaching 'failed' — and 'disconnected' is often transient, a
// few seconds of a wifi handoff or a cell tower switch that recovers on its
// own with the *same* peer connection and the *same* OpenAI realtime
// session still intact. Previously any 'disconnected' immediately tore the
// whole session down — but ending the session means the next attempt mints
// a brand new OpenAI realtime session with zero memory of the conversation
// so far (LEXIS would restart onboarding mid-conversation), which reads as
// far more broken than a few seconds of "Reconnecting...". This grace
// window lets a real recovery happen quietly; only if the connection is
// still down when it expires does this become a real, user-visible failure.
const RECONNECT_GRACE_MS = 8000;

// The single source of truth for what the live session is doing right now
// — see scripts/design/lexis-visual-system.md's Live Conversation section.
// Previously `isConnected`/`isConnecting` were independent booleans that
// had to be kept in sync by hand at every call site; a state this file
// forgot to flip in lockstep would leave e.g. the avatar showing "active"
// while the action bar still showed "not connected". Replacing both with
// one enum removes that whole class of drift — everything UI-facing
// (avatar activity, status color, button enabled-state) derives from this
// one value instead of from multiple flags that could disagree.
//
//   idle          — no session, nothing in flight
//   connecting    — token fetch / WebRTC handshake in progress
//   listening     — connected, it's the student's turn (or a lull between turns)
//   processing    — student just stopped talking; waiting on LEXIS's reply
//   speaking      — LEXIS's response is playing
//   interrupted   — brief flash right after a barge-in, before settling to 'listening'
//   reconnecting  — connectionState dropped to 'disconnected'; inside the grace window above
//   error         — a real, terminal failure (see sessionError for the message)

// An error whose cause has its own wording. `key` indexes APP_TEXT.errors;
// `message` is the technical detail, for the error log only.
function appError(key, message) {
  return Object.assign(new Error(message), { key });
}

// Sorts getUserMedia's raw DOMException names into causes a student can act
// on. An unrecognised one gets the general wording, and the browser's own
// message still reaches the error log, so a new failure isn't hidden.
function micErrorKey(err) {
  switch (err.name) {
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return 'micNone';
    case 'NotAllowedError':
    case 'PermissionDeniedError':
      return 'micDenied';
    case 'NotReadableError':
    case 'TrackStartError':
      return 'micBusy';
    case 'SecurityError':
      return 'micBlocked';
    default:
      return 'micOther';
  }
}

// Turns a 403 from the backend into { kind, minutes } for WelcomeStage. The
// backend sends `reason`; the fallbacks cover the minutes between the two
// Vercel projects deploying, when an older API is still answering.
function limitFrom(err, profile) {
  if (err.error === 'FAIR_USE_REACHED') {
    return { kind: err.reason || (profile?.stripe_subscription_id ? 'plan_minutes' : 'pass_minutes'), minutes: err.minutes };
  }
  return { kind: err.reason || (['free_trial', 'expired'].includes(profile?.subscription_status) ? 'trial' : 'pass_ended') };
}

export default function LexisApp({ navigateTo }) {
  // App.jsx's router already redirects to /auth before this component ever
  // mounts when there's no session, so `session` is guaranteed here.
  const { session, profile, refreshProfile, signOut } = useAuth();

  // Authenticated session UI, not marketing content — same noindex
  // treatment as AuthPage.jsx, both belonging to /app.
  // What the screens are written in, not what is being learned.
  const [uiLang, setUiLangState] = useState(getUiLang);
  const t = APP_TEXT[uiLang];
  const switchUiLang = () => {
    const next = uiLang === 'th' ? 'en' : 'th';
    setUiLang(next);
    setUiLangState(next);
  };

  useSeo({
    title: 'LEXIS',
    htmlLang: uiLang,
    robots: 'noindex, nofollow'
  });

  const justPaid = new URLSearchParams(window.location.search).get('payment') === 'success';
  const checkoutSessionId = new URLSearchParams(window.location.search).get('session_id');

  // LEXIS Community pay-it-forward add-on — only meaningful alongside
  // justPaid, never read on its own.
  //
  // This used to be a `?sponsor=1` flag the backend wrote into success_url
  // from whatever the pricing page's checkbox said before checkout started.
  // The add-on is now also offered on Stripe's own page (optional_items),
  // where it can be added — or an already-added one removed — after that URL
  // was fixed, so the flag was reporting an intention rather than a purchase.
  // It is answered by the server from the paid line items instead, which
  // means it arrives a moment late; false until then, which is the right way
  // round for a thank-you.
  const [justSponsored, setJustSponsored] = useState(false);

  // Stage machine — see the file header. 'welcome' is always the entry
  // point; nothing auto-advances past it.
  const [stage, setStage] = useState('welcome');
  // Each stage is a new screen in one document, so without this it opens
  // wherever the last one was scrolled to: on a small phone that put the top
  // of the error and out-of-minutes messages above the fold.
  useEffect(() => { window.scrollTo(0, 0); }, [stage]);

  // Feedback (State 04) — result of one POST /api/feedback call, fired by
  // the effect below whenever `stage` becomes 'feedback'. `feedback` can be
  // { confidence, strengths, improvements } or { insufficient: true, message }
  // — see backend/app.mjs's /api/feedback for what decides which shape.
  const [feedback, setFeedback] = useState(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState(false);

  // History screen (reachable from Welcome, not one of the four core
  // session-flow stages — see HistoryStage.jsx's own header comment).
  // Fetched fresh from GET /api/history every time `stage` becomes
  // 'history', same pattern as the feedback effect below.
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState(false);

  // State Management
  const [voiceState, setVoiceState] = useState('idle'); // see VOICE_STATES doc above
  const [status, setStatus] = useState(t.status.ready); // human-readable line shown in LiveStage, updated in lockstep with voiceState
  // Surfaces a session that failed before ever connecting (mic denied, SDP
  // exchange failure, token broker error, etc.) — set in startSession's
  // catch block, shown as a banner on WelcomeStage since that's exactly
  // where endSession() routes a never-connected attempt back to. Distinct
  // from `limit` below (a specific, expected 403 case with its own "See
  // passes" CTA) — this is the generic catch-all. Cleared at the start of
  // every new attempt. Holds a key into APP_TEXT.errors, never raw text: an
  // OpenAI 429 body once reached the screen as "SDP exchange failed with
  // status 429: {...}". The raw text goes to reportError instead.
  //
  // Also set when a live call drops. That used to go only to `status`, which
  // LiveStage shows and endSession had already closed, so nobody saw it.
  const [sessionError, setSessionError] = useState('');
  const [transcripts, setTranscripts] = useState([]);
  const [audioLevel, setAudioLevel] = useState(0);
  const [tutorLevel, setTutorLevel] = useState(0); // LEXIS's own voice energy, drives the waveform ring
  // Phonetic mouth data derived from the same frames (src/lib/visemes.js).
  // `openness` replaces loudness as the mouth-open signal — an /s/ is loud
  // and made with the mouth nearly shut, which the old level-only mapping
  // could not express. `visemes` is only usable by a rig that actually has
  // those blend shapes; the placeholder .glb has none, so it stays inert
  // until a real ARKit export is dropped in.
  const [tutorMouth, setTutorMouth] = useState({ openness: 0, visemes: emptyVisemes() });
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  // Why the backend refused a session, as { kind, minutes }, or null. `kind`
  // is a key into APP_TEXT.limits.
  const [limit, setLimit] = useState(null);
  // Cancel Plan (WelcomeStage's header control, per RefundPage.jsx's
  // "Cancelling a plan" section) — POST /api/stripe/cancel sets Stripe's
  // cancel_at_period_end flag, which leaves profile.subscription_status as
  // 'active' until the period actually ends (the webhook only flips it to
  // 'canceled' once Stripe fires customer.subscription.deleted). So the
  // "won't renew" state has to be tracked locally here rather than read
  // off `profile`, which won't reflect it until the period is over.
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState(false);
  const [cancelAtPeriodEnd, setCancelAtPeriodEnd] = useState(false);
  const [cancelPeriodEnd, setCancelPeriodEnd] = useState(null);
  const [targetLanguage, setTargetLanguage] = useState(() => {
    try {
      return localStorage.getItem(TARGET_LANGUAGE_STORAGE_KEY) === 'th' ? 'th' : 'en';
    } catch {
      return 'en'; // localStorage can throw in some privacy modes — default, don't crash the page over a preference.
    }
  });
  // Mobile browsers can silently block autoplay on the remote <audio>
  // element — its srcObject is set inside pc.ontrack, which fires
  // asynchronously well after the click that started the session, outside
  // the window some browsers associate with that user gesture. Input (mic)
  // keeps working fine either way, since that's a separate permission; only
  // LEXIS's own voice goes silent, with no error — just a transcript with
  // nothing audible behind it. Surfaced inside LiveStage, driven by this flag.
  const [audioBlocked, setAudioBlocked] = useState(false);

  // References
  // Last mouth frame actually pushed into state — see mouthChanged above.
  const lastMouthRef = useRef(null);
  const pcRef = useRef(null);
  // Poll handle for the playout-lag measurement in setupDualVisualizers;
  // held here so teardown can clear it like the other visualizer handles.
  const visualizerStatsTimerRef = useRef(null);
  const dcRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const localAnalyserRef = useRef(null);
  const remoteAnalyserRef = useRef(null);
  const localAudioContextRef = useRef(null);
  const remoteAudioContextRef = useRef(null);
  const animFrameRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const heartbeatIntervalRef = useRef(null);
  const canvasRef = useRef(null);
  const transcriptContainerRef = useRef(null);
  const isAssistantSpeakingRef = useRef(false);
  // True only once a session actually reaches pc.connectionState ===
  // 'connected' this attempt — endSession() reads this (not `stage`, which
  // would be a stale-closure read here; see the directionOverride comment
  // on startSession below for the same class of bug elsewhere in this
  // file) to decide whether ending the call should route to Feedback (real
  // conversation happened) or back to Welcome (never actually connected —
  // a mic error, an exhausted trial, a failed SDP exchange; nothing to
  // give feedback on).
  const wasConnectedRef = useRef(false);
  // The direction actually used to mint *this* session's token — captured
  // once at session start rather than read from `targetLanguage` later, so
  // feedback/translation stay correct even in the (currently impossible,
  // but cheap to guard) case that targetLanguage state changes between a
  // session starting and it ending.
  const sessionDirectionRef = useRef('en');
  // Pending grace-window timer for a 'disconnected' connectionState — see
  // RECONNECT_GRACE_MS's comment above.
  const reconnectTimeoutRef = useRef(null);

  // Derived, never independently settable — see voiceState's own comment
  // above for why this replaced two separate booleans that used to have
  // to be kept in sync by hand at every call site.
  const isConnected = ['listening', 'processing', 'speaking', 'interrupted'].includes(voiceState);
  const isConnecting = voiceState === 'connecting' || voiceState === 'reconnecting';

  // Reported: while LEXIS is speaking, the page kept auto-scrolling down
  // to the transcript, dragging the avatar out of view right when you'd
  // want to watch it — every streamed transcript chunk (very frequent,
  // word-by-word while she talks) re-triggered the scroll. Root cause:
  // scrollIntoView() on a sentinel element defaults to block:'start',
  // which scrolls *every* scrollable ancestor needed to satisfy that
  // alignment — including the whole page, not just this bounded transcript
  // box, whenever the box itself isn't fully within the viewport (routine
  // on a phone). Setting scrollTop directly on the transcript container
  // only ever scrolls that one element, never the page around it.
  useEffect(() => {
    const el = transcriptContainerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [transcripts]);

  // Drop ?payment=success from the URL once shown, so refreshing this page
  // later doesn't keep re-showing "payment confirmed" indefinitely. The
  // session id is read out of the URL above, during render, so stripping it
  // here does not race the lookup below.
  useEffect(() => {
    if (!justPaid) return undefined;

    let abandoned = false;
    // One call site for the analytics event so it fires exactly once
    // whichever way the lookup goes. A failed lookup is not a failed
    // purchase: it reports sponsorAdd: false and shows no thank-you, which
    // is the quiet wrong answer rather than the loud one.
    const settle = (sponsored) => {
      if (abandoned) return;
      if (sponsored) setJustSponsored(true);
      trackEvent('checkout_completed', { metadata: { planTier: profile?.subscription_tier, sponsorAdd: sponsored } });
    };

    if (checkoutSessionId && session) {
      fetch(`${BACKEND_URL}/api/stripe/checkout-result?session_id=${encodeURIComponent(checkoutSessionId)}`, {
        headers: { 'Authorization': `Bearer ${session.access_token}` }
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => settle(Boolean(data?.sponsored)))
        .catch(() => settle(false));
    } else {
      settle(false);
    }

    window.history.replaceState({}, '', '/app');
    return () => { abandoned = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The Stripe redirect can beat its own webhook. `profile` is fetched once
  // when the session loads and nothing refetched it afterwards, so a card
  // buyer whose webhook landed a moment late was shown "we're waiting for
  // your bank to confirm" and left there — the copy told them to refresh the
  // page by hand, and nothing would have changed it if they didn't.
  //
  // So poll, briefly. Backing off 1s, 1.6s, 2.6s … over six tries covers
  // about 26 seconds, which is far longer than a card takes and far shorter
  // than PromptPay, where the wait really is the bank's and the existing
  // message is the honest one. The effect re-runs on every `profile` change,
  // which is what chains one attempt to the next, and stops itself the
  // moment access appears.
  const paidPollsRef = useRef(0);
  useEffect(() => {
    if (!justPaid) return undefined;
    if (hasLiveAccess(profile)) return undefined;
    if (paidPollsRef.current >= 6) return undefined;
    const wait = Math.round(1000 * Math.pow(1.6, paidPollsRef.current));
    const timer = setTimeout(() => {
      paidPollsRef.current += 1;
      refreshProfile();
    }, wait);
    return () => clearTimeout(timer);
  }, [justPaid, profile, refreshProfile]);

  // Spacebar toggles session start/end, but only when focus is on the page
  // body (not while typing in a field elsewhere — not that this page has
  // any text inputs today, but the guard costs nothing).
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        if (isConnected) {
          endSession();
        } else if (!isConnecting && stage === 'welcome') {
          setStage('topics');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, isConnecting, stage, voiceState]);

  useEffect(() => {
    return () => endSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fires once whenever a just-ended session lands on the Feedback stage —
  // see endSession() below for what puts `stage` here. Reads `transcripts`
  // via closure rather than as a dependency deliberately: the session has
  // already fully ended by the time this runs (no more events can append
  // to it), so it's frozen, and depending on it would just needlessly
  // re-fire this effect on every transcript update during the call.
  useEffect(() => {
    if (stage !== 'feedback') return;
    let cancelled = false;
    setFeedbackLoading(true);
    setFeedbackError(false);
    setFeedback(null);

    (async () => {
      try {
        const { data: { session: freshSession } } = await supabase.auth.getSession();
        if (!freshSession) throw new Error('Not signed in.');
        const res = await fetch(`${BACKEND_URL}/api/feedback`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${freshSession.access_token}`
          },
          body: JSON.stringify({ transcripts: spokenLines(transcripts), direction: sessionDirectionRef.current })
        });
        if (!res.ok) throw new Error(`Feedback request failed: ${res.status}`);
        const data = await res.json();
        if (!cancelled) setFeedback(data);
      } catch (err) {
        console.warn('[LEXIS Feedback Warning]', err);
        if (!cancelled) setFeedbackError(true);
      } finally {
        if (!cancelled) setFeedbackLoading(false);
      }
    })();

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  // Fires whenever `stage` becomes 'history' — always a fresh fetch rather
  // than caching, since a new session's feedback could have just been
  // added since the last visit.
  useEffect(() => {
    if (stage !== 'history') return;
    let cancelled = false;
    setHistoryLoading(true);
    setHistoryError(false);

    (async () => {
      try {
        const { data: { session: freshSession } } = await supabase.auth.getSession();
        if (!freshSession) throw new Error('Not signed in.');
        const res = await fetch(`${BACKEND_URL}/api/history`, {
          headers: { 'Authorization': `Bearer ${freshSession.access_token}` }
        });
        if (!res.ok) throw new Error(`History request failed: ${res.status}`);
        const data = await res.json();
        if (!cancelled) setHistory(Array.isArray(data.history) ? data.history : []);
      } catch (err) {
        console.warn('[LEXIS History Warning]', err);
        if (!cancelled) setHistoryError(true);
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    })();

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  const sendClientEvent = (eventObj) => {
    if (dcRef.current && dcRef.current.readyState === 'open') {
      dcRef.current.send(JSON.stringify(eventObj));
    }
  };

  // Fires once per completed LEXIS turn (see the response.done handler
  // below) — a separate, non-blocking call rather than something the
  // realtime session itself produces inline. See /api/translate's own
  // comment in backend/app.mjs for why. Failures here are deliberately
  // silent: a transcript line just renders without a translation rather
  // than surfacing an error over something as minor as a caption.
  const requestTranslation = useCallback(async (id, text, direction) => {
    try {
      const { data: { session: freshSession } } = await supabase.auth.getSession();
      if (!freshSession) return;
      const res = await fetch(`${BACKEND_URL}/api/translate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${freshSession.access_token}`
        },
        body: JSON.stringify({ text, direction })
      });
      if (!res.ok) return;
      const data = await res.json();
      if (!data.translation) return;
      setTranscripts((prev) => addTranslation(prev, id, data.translation));
    } catch (err) {
      console.warn('[LEXIS Translate Warning]', err);
    }
  }, []);

  const setupDualVisualizers = (localStream, remoteStream) => {
    try {
      // Local Mic Analyser
      const localCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (localCtx.state === 'suspended') localCtx.resume();
      const localAnalyser = localCtx.createAnalyser();
      localAnalyser.fftSize = 512;
      localCtx.createMediaStreamSource(localStream).connect(localAnalyser);
      localAudioContextRef.current = localCtx;
      localAnalyserRef.current = localAnalyser;

      // Remote AI Analyser — still a STREAM tap, deliberately.
      //
      // History, so the wrong fix is not tried a third time. The mouth led
      // the voice because this tap sees packets as they arrive off the
      // network, while the <audio> element plays them after its own jitter
      // buffer. On 2 Sep 2026 that was addressed by tapping the element
      // instead (createMediaElementSource) so analysis and playback would
      // share a clock. On a real Android device it made LEXIS speak
      // NOTICEABLY SLOWER — almost certainly a resample, since WebRTC audio
      // is 48kHz and a default AudioContext adopts the device's preferred
      // rate. Slower speech is a far worse fault than an early mouth on a
      // product whose value is how a tutor sounds, so it was reverted.
      //
      // The fix now runs the other way round, and this is the key idea:
      // the audio path is left completely alone, and the VISUAL signal is
      // delayed to meet it (see remoteLevelHistory below). Nothing here can
      // resample, reroute or slow down what the student hears, because
      // nothing here touches playback at all — the worst case of getting
      // the delay wrong is a mouth that lags slightly, which is the same
      // class of fault as today's, not a new one.
      let jawAnalyser = null;
      if (remoteStream) {
        const remoteCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (remoteCtx.state === 'suspended') remoteCtx.resume();
        const remoteAnalyser = remoteCtx.createAnalyser();
        remoteAnalyser.fftSize = 512;
        const remoteSource = remoteCtx.createMediaStreamSource(remoteStream);
        remoteSource.connect(remoteAnalyser);
        // A second tap for the photo's jaw: it needs far less smoothing than
        // the waveform ring, which looks nervous without it. See
        // createJawTracker in lib/visemes.js.
        jawAnalyser = remoteCtx.createAnalyser();
        Object.assign(jawAnalyser, JAW_ANALYSER);
        remoteSource.connect(jawAnalyser);
        remoteAudioContextRef.current = remoteCtx;
        remoteAnalyserRef.current = remoteAnalyser;
      }

      const localData = new Uint8Array(localAnalyser.frequencyBinCount);
      const remoteData = remoteAnalyserRef.current ? new Uint8Array(remoteAnalyserRef.current.frequencyBinCount) : null;

      // How far the analyser runs AHEAD of what the student actually hears:
      // the receiver's jitter buffer plus the output device's own latency.
      // Both are measured rather than guessed, because neither is a
      // constant — jitter buffer depth adapts to the network, and output
      // latency differs wildly between a laptop speaker and Bluetooth
      // earbuds, which is exactly the range this product is used across.
      // Starts at 0 so the mouth behaves exactly as before until a real
      // reading arrives.
      let playoutLagMs = 0;
      const statsTimer = setInterval(async () => {
        try {
          const pc = pcRef.current;
          if (!pc || pc.connectionState !== 'connected') return;
          const stats = await pc.getStats();
          let lag = 0;
          stats.forEach((report) => {
            if (report.type === 'inbound-rtp' && report.kind === 'audio' && report.jitterBufferEmittedCount > 0) {
              // Cumulative averages, so this is the mean depth over the
              // call rather than an instantaneous spike — steadier to drive
              // an animation from.
              lag = (report.jitterBufferDelay / report.jitterBufferEmittedCount) * 1000;
            }
          });
          const outputLatency = remoteAudioContextRef.current?.outputLatency
            || remoteAudioContextRef.current?.baseLatency
            || 0;
          lag += outputLatency * 1000;
          // Clamped hard. A wild reading from a browser that reports these
          // fields oddly should not park the mouth half a second behind.
          playoutLagMs = Math.max(0, Math.min(400, lag));
        } catch {
          // Stats are a nicety; losing them just means no compensation.
        }
      }, 2000);
      visualizerStatsTimerRef.current = statsTimer;

      // Recent tutor levels, so the mouth can be driven by what was heard
      // playoutLagMs ago instead of what just arrived. One second of
      // history at ~60fps is a small, fixed cost and covers the 400ms cap
      // with room to spare.
      const remoteLevelHistory = [];
      const readJaw = createJawTracker();
      const jawData = jawAnalyser ? new Uint8Array(jawAnalyser.frequencyBinCount) : null;
      let lastFrameAt = performance.now();

      const renderFrame = () => {
        if (!localAnalyserRef.current) return;

        localAnalyser.getByteFrequencyData(localData);
        let localSum = 0;
        for (let i = 0; i < localData.length; i++) localSum += localData[i];
        const localLevel = localSum / localData.length;

        let remoteLevel = 0;
        if (remoteAnalyserRef.current && remoteData) {
          remoteAnalyserRef.current.getByteFrequencyData(remoteData);
          let remoteSum = 0;
          for (let i = 0; i < remoteData.length; i++) remoteSum += remoteData[i];
          const rawRemote = remoteSum / remoteData.length;
          remoteLevel = rawRemote > 8 ? rawRemote : 0; // Noise-floor gate
        }

        // The waveform ring stays on the live signal: it also reflects the
        // student's own mic, which they hear with no delay, so holding it
        // back would make their own voice feel laggy to fix someone else's.
        const effectiveLevel = Math.max(localLevel, remoteLevel * 0.9);
        setAudioLevel(Math.min(100, Math.round((effectiveLevel / 128) * 100)));

        // The mouth, however, is only ever about LEXIS, and is the one
        // thing a viewer checks against the voice — so it gets the delayed
        // reading.
        const now = performance.now();
        // Analysed once, here, and carried through the delay buffer with its
        // own frame — re-analysing later against a stale byte array would
        // silently pair one frame's spectrum with another frame's loudness.
        const mouth = remoteData
          ? analyseFrame(remoteData, remoteAudioContextRef.current?.sampleRate || 48000, remoteAnalyserRef.current?.fftSize || 512)
          : { openness: 0, visemes: emptyVisemes() };
        if (jawAnalyser) {
          jawAnalyser.getByteFrequencyData(jawData);
          // Rounded so an idle mouth compares equal and costs no renders.
          mouth.jaw = Math.round(readJaw(jawData, jawAnalyser.context.sampleRate, (now - lastFrameAt) / 1000) * 100) / 100;
        }
        lastFrameAt = now;
        remoteLevelHistory.push({ t: now, level: remoteLevel, mouth });
        while (remoteLevelHistory.length > 1 && now - remoteLevelHistory[0].t > 1000) {
          remoteLevelHistory.shift();
        }
        const target = now - playoutLagMs;
        let heard = remoteLevelHistory[0];
        for (let i = remoteLevelHistory.length - 1; i >= 0; i--) {
          if (remoteLevelHistory[i].t <= target) { heard = remoteLevelHistory[i]; break; }
        }
        setTutorLevel(Math.min(100, Math.round((heard.level / 128) * 100)));
        // The mouth data rides the SAME delayed sample, so the shape and the
        // opening are never a frame out of step with each other.
        //
        // Guarded because analyseFrame allocates a fresh object per frame, so
        // the reference always differs and React can never bail out the way
        // it does for setTutorLevel's number. Unguarded, this re-rendered
        // LexisApp and the whole live stage at frame rate for the entire
        // call — including silence, where every value is identical and the
        // old level-only path did nothing at all. Comparing the values
        // restores that: an idle mouth stops costing renders.
        if (mouthChanged(lastMouthRef.current, heard.mouth)) {
          lastMouthRef.current = heard.mouth;
          setTutorMouth(heard.mouth);
        }

        // Render Canvas Waveform Ring
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          const width = canvas.width;
          const height = canvas.height;
          const centerX = width / 2;
          const centerY = height / 2;
          const baseRadius = 80;

          ctx.clearRect(0, 0, width, height);
          ctx.beginPath();

          const activeData = remoteLevel > localLevel + 8 ? remoteData : localData;
          // Teal for LEXIS, amber for the student — matches the v2026.4
          // semantic palette (teal = "LEXIS is alive", amber = action/self).
          const strokeColor = remoteLevel > localLevel + 8 ? '#2dd4bf' : '#FF9E00';

          if (activeData) {
            const points = 64;
            for (let i = 0; i < points; i++) {
              const angle = (i / points) * Math.PI * 2;
              const value = activeData[i % activeData.length] / 255;
              const radius = baseRadius + value * 35;
              const x = centerX + Math.cos(angle) * radius;
              const y = centerY + Math.sin(angle) * radius;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
          }
          ctx.closePath();
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = 3;
          ctx.shadowBlur = 15;
          ctx.shadowColor = strokeColor;
          ctx.stroke();
        }

        animFrameRef.current = requestAnimationFrame(renderFrame);
      };
      renderFrame();

    } catch (err) {
      console.warn('[LEXIS Visualizer Warning]', err);
    }
  };

  // directionOverride/topicOverride let the Topics stage start a session
  // with the values just picked, without a stale-closure bug: calling
  // setSelectedTopic(topic) then startSession() in the same handler would
  // still read the *previous* render's selectedTopic below (React batches
  // the state update), so the caller passes the freshly-picked values in
  // directly instead of relying on state having already re-rendered.
  const startSession = async (directionOverride, topicOverride) => {
    if (isConnecting || isConnected) return;

    if (!session) {
      navigateTo('/auth');
      return;
    }

    const direction = directionOverride ?? targetLanguage;
    sessionDirectionRef.current = direction;
    wasConnectedRef.current = false;

    setVoiceState('connecting');
    setStatus(t.status.preparing);
    setLimit(null);
    setSessionError('');
    setAudioBlocked(false);
    // Practising twice without a page reload carried the first call's lines
    // into the second, on screen and in what /api/feedback graded.
    setTranscripts([]);

    // Local, not React state: the catch block below needs to know whether
    // *this* attempt already surfaced the trial-exhausted banner (which has
    // its own message + "See passes" CTA) so it doesn't also stack the
    // generic sessionError banner on top. Reading the `limit`
    // React state there would hit the same stale-closure problem
    // documented on startSession's directionOverride param above —
    // setLimit(...) a few lines up doesn't change what
    // `limit` evaluates to later in this same synchronous
    // function run, only what it'll be on the *next* render.
    let isUpgradeError = false;

    try {
      // 1. Fetch Ephemeral Token with User JWT
      const tokenRes = await fetch(`${BACKEND_URL}/api/session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ direction, topic: topicOverride ?? undefined })
      });

      if (!tokenRes.ok) {
        const err = await tokenRes.json().catch(() => ({}));
        if (tokenRes.status === 403 && (err.error === 'TRIAL_EXHAUSTED' || err.error === 'FAIR_USE_REACHED')) {
          isUpgradeError = true;
          setLimit(limitFrom(err, profile));
          throw new Error(err.message || err.error);
        }
        throw appError(tokenRes.status === 401 ? 'expired' : 'connect', err.error || `Broker error status: ${tokenRes.status}`);
      }

      const data = await tokenRes.json();
      const clientSecret = data.client_secret;
      if (!clientSecret) throw new Error('Received invalid client secret from token broker.');

      setStatus(t.status.connecting);

      // 2. Instantiate PeerConnection
      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      });
      pcRef.current = pc;

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') {
          // Cancels a pending reconnect-grace timeout if this is a recovery
          // from a 'disconnected' blip, not just the initial connect — a
          // harmless no-op via the ref-null guard when it's the latter.
          if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
            reconnectTimeoutRef.current = null;
          }
          wasConnectedRef.current = true;
          setStatus(t.status.waiting);
          setVoiceState('listening');

          // Trigger 30-second Telemetry Heartbeat. Re-fetch the session on
          // every tick rather than closing over the token from session
          // start — supabase-js auto-rotates the JWT roughly hourly, and a
          // long practice session would otherwise start sending a stale
          // token, fail every heartbeat with 401, and silently stop
          // recording usage with no error surfaced to the user. Re-running
          // this on a reconnect recovery too is harmless — it just clears
          // and restarts the same 30s interval.
          if (heartbeatIntervalRef.current) clearInterval(heartbeatIntervalRef.current);
          heartbeatIntervalRef.current = setInterval(async () => {
            try {
              const { data: { session: freshSession } } = await supabase.auth.getSession();
              if (!freshSession) {
                setSessionError('expired');
                endSession();
                return;
              }
              const res = await fetch(`${BACKEND_URL}/api/heartbeat`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${freshSession.access_token}`
                }
              });
              if (res.status === 403) {
                const err = await res.json().catch(() => ({}));
                setLimit(limitFrom(err, profile));
                endSession();
              } else if (res.ok) {
                refreshProfile(); // keeps the header's remaining-time display live
              }
            } catch (e) {
              console.warn('[LEXIS Telemetry Warning]', e);
            }
          }, 30000);

        } else if (pc.connectionState === 'failed') {
          // Unlike 'disconnected' below, the browser only reports 'failed'
          // once it's given up on the ICE negotiation entirely — not
          // something a short grace window can recover from. End for real.
          if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
            reconnectTimeoutRef.current = null;
          }
          setSessionError('dropped');
          endSession();

        } else if (pc.connectionState === 'disconnected') {
          // See RECONNECT_GRACE_MS's comment above — give a real recovery a
          // few seconds before treating this as a failure. Only arm one
          // timer at a time (repeated flapping between disconnected states
          // shouldn't stack up timeouts).
          setVoiceState('reconnecting');
          setStatus(t.status.reconnecting);
          if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectTimeoutRef.current = null;
            // Guard against a stale timeout from *this* pc outliving it —
            // if the student already ended this session and started a
            // fresh one in the meantime, pcRef.current now points at that
            // new attempt's connection, not this one, and a still-
            // connecting new session must not get killed by an old timer
            // that was only ever watching the previous one.
            if (pcRef.current === pc && pc.connectionState !== 'connected') {
              setSessionError('dropped');
              endSession();
            }
          }, RECONNECT_GRACE_MS);
        }
      };

      // 3. Audio Output Setup
      const audioEl = document.createElement('audio');
      audioEl.autoplay = true;
      audioEl.playsInline = true;
      audioEl.style.display = 'none';
      document.body.appendChild(audioEl);
      remoteAudioRef.current = audioEl;

      pc.ontrack = (e) => {
        if (e.streams && e.streams[0]) {
          audioEl.srcObject = e.streams[0];
          // `autoplay` alone doesn't guarantee playback starts — some mobile
          // browsers block it here since this callback fires async, outside
          // the gesture window. Explicitly attempt play() and surface a
          // "tap to enable audio" prompt on rejection instead of failing
          // silently (see the audioBlocked banner in LiveStage).
          audioEl.play().then(() => setAudioBlocked(false)).catch((playErr) => {
            console.warn('[LEXIS Audio] Autoplay blocked, prompting for a tap:', playErr);
            setAudioBlocked(true);
          });
          setupDualVisualizers(mediaStreamRef.current, e.streams[0]);
        }
      };

      // 4. Microphone Capture with Hardware AEC Flags
      let stream;
      try {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: { ideal: true },
              noiseSuppression: { ideal: true },
              autoGainControl: { ideal: true },
              echoCancellationType: { ideal: 'system' },
              channelCount: { ideal: 1 },
              sampleRate: { ideal: 48000 },
              googEchoCancellation: { ideal: true },
              googNoiseSuppression: { ideal: true }
            }
          });
        } catch (mediaErr) {
          if (mediaErr.name === 'OverconstrainedError') {
            stream = await navigator.mediaDevices.getUserMedia({
              audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
            });
          } else {
            throw mediaErr;
          }
        }
      } catch (mediaErr) {
        // Translate the raw DOMException into something a student (not a
        // web dev) can act on. Both the strict attempt above and its
        // OverconstrainedError fallback land here on final failure, so this
        // is the one place that needs to know the friendly wording.
        throw appError(micErrorKey(mediaErr), `${mediaErr.name}: ${mediaErr.message}`);
      }

      mediaStreamRef.current = stream;
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      // 5. DataChannel & Synchronized Barge-In Handlers
      const dc = pc.createDataChannel('oai-events');
      dcRef.current = dc;

      // Belong to this call only, so they live here rather than in refs a
      // later call would inherit. See lib/callTurns.js.
      let reply = NO_REPLY;
      const lexisText = new Map(); // item_id -> her words so far, for translation
      const loggedFaults = new Set();

      dc.onmessage = (e) => {
        try {
          const event = JSON.parse(e.data);

          const progress = replyProgress(reply, event);
          reply = progress.reply;
          const fault = callFault(event);
          if (fault) {
            console.error('[LEXIS Realtime Fault]', fault);
            // Once per call per fault: a rate limit repeats on every turn.
            if (!loggedFaults.has(fault)) {
              loggedFaults.add(fault);
              reportError('Realtime Fault', new Error(fault), { direction });
            }
          }

          if (event.type === 'response.created') {
            isAssistantSpeakingRef.current = true;
            setVoiceState('speaking');
            setStatus(t.status.speaking);
            // Every barge-in below (auto via VAD, or the manual hand
            // button) explicitly pauses the <audio> element — and pause()
            // doesn't auto-reverse itself just because the same underlying
            // MediaStream keeps producing new frames for the *next*
            // response. Without an explicit play() here, one interruption
            // (even a false one from mic echo picking up LEXIS's own
            // voice) leaves every later reply in the session silent while
            // the transcript keeps working fine, since that's driven by
            // the data channel, not audio element state. Calling play() on
            // an already-playing element is a harmless no-op, so this is
            // safe to run on every response.
            remoteAudioRef.current?.play().catch((playErr) => {
              console.warn('[LEXIS Audio] Resume after barge-in blocked:', playErr);
              setAudioBlocked(true);
            });
          } else if (event.type === 'response.audio_transcript.delta' || event.type === 'response.output_audio_transcript.delta') {
            lexisText.set(event.item_id, (lexisText.get(event.item_id) || '') + (event.delta || ''));
            setTranscripts((prev) => addLexisText(prev, event.item_id, event.delta));
          } else if (event.type === 'input_audio_buffer.committed') {
            setTranscripts((prev) => reserveStudentLine(prev, event.item_id));
          } else if (event.type === 'conversation.item.input_audio_transcription.completed') {
            setTranscripts((prev) => setStudentText(prev, event.item_id, event.transcript));
          } else if (event.type === 'input_audio_buffer.speech_started') {
            // Synchronized Client Barge-In
            const wasBargeIn = isAssistantSpeakingRef.current;
            if (wasBargeIn) {
              if (remoteAudioRef.current) {
                remoteAudioRef.current.pause();
                remoteAudioRef.current.currentTime = 0;
              }
              sendClientEvent({ type: 'response.cancel' });
              sendClientEvent({ type: 'output_audio_buffer.clear' });
              isAssistantSpeakingRef.current = false;
            }
            setStatus(t.status.hearing);
            if (wasBargeIn) {
              // A real interruption — flash 'interrupted' briefly ("Your
              // turn") before settling into the ordinary listening state,
              // rather than jumping straight there. Purely a UI moment;
              // the actual barge-in (stopping playback, cancelling the
              // response) already happened synchronously above.
              setVoiceState('interrupted');
              window.setTimeout(() => setVoiceState((current) => (current === 'interrupted' ? 'listening' : current)), 180);
            } else {
              // The student just started talking normally — LEXIS wasn't
              // speaking, so there was nothing to interrupt.
              setVoiceState('listening');
            }
          } else if (event.type === 'input_audio_buffer.speech_stopped') {
            // The student just stopped talking, but LEXIS hasn't started
            // responding yet — server_vad's silence_duration_ms plus
            // whatever the model takes to start generating a reply is a
            // real, sometimes-noticeable gap. Previously the UI just kept
            // saying "Listening..." through that whole gap, which reads as
            // stalled rather than working.
            setVoiceState('processing');
            setStatus(t.status.thinking);
          } else if (event.type === 'response.done') {
            isAssistantSpeakingRef.current = false;
            // Kick off the live-translation subtitle for the turn that just
            // finished — see requestTranslation's own comment above for why
            // this is a separate async call rather than blocking anything.
            // Taking the line out of lexisText guards against asking twice
            // (response.done can, in principle, land more than once for
            // edge-case turns).
            for (const [id, text] of lexisText) {
              lexisText.delete(id);
              if (text) requestTranslation(id, text, direction);
            }
          }

          // After the branches above, so a finished reply has the last word.
          // response.created already set 'speaking' for itself.
          if (progress.show && event.type !== 'response.created') {
            setVoiceState(progress.show);
            const failed = event.type === 'response.done' && fault;
            setStatus(progress.show === 'speaking' ? t.status.speaking : failed ? t.status.noReply : t.status.waiting);
          }
        } catch (err) {
          console.error('[LEXIS Event Error]', err);
        }
      };

      // 6. SDP Exchange with OpenAI Calls Gateway
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const baseUrl = 'https://api.openai.com/v1/realtime';
      // Must match the model backend/app.mjs's /api/session used to mint
      // this clientSecret — the SDP exchange 404s otherwise (this exact
      // mismatch has broken before; see that endpoint's own comment on
      // OPENAI_MODEL). Previously two independent hardcoded strings kept
      // in sync by hand across two files; now /api/session returns the
      // model it actually used (data.model, above) and this just reads
      // that back, so there's one source of truth instead of two literals
      // that can drift. The 'gpt-realtime' fallback only matters against
      // an old cached backend response shape that predates this field.
      const model = data.model || 'gpt-realtime';

      const sdpResponse = await fetch(`${baseUrl}/calls?model=${model}`, {
        method: 'POST',
        body: offer.sdp,
        headers: {
          'Authorization': `Bearer ${clientSecret}`,
          'Content-Type': 'application/sdp'
        }
      });

      if (!sdpResponse.ok) {
        // A persistent 429 that survives several minutes and a page reload
        // isn't a normal per-minute rate limit — likely a concurrent-session
        // cap or quota issue on the OpenAI account/tier. Reading the body is
        // the only way to tell those apart instead of guessing from the
        // status code alone; OpenAI returns a JSON {error:{message,...}}
        // body even for the SDP-exchange endpoint.
        const errorBody = await sdpResponse.text().catch(() => '');
        throw new Error(`SDP exchange failed with status ${sdpResponse.status}${errorBody ? `: ${errorBody.slice(0, 300)}` : ''}`);
      }

      const answerSdp = await sdpResponse.text();
      await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });
      trackEvent('session_connected', { metadata: { direction, subscriptionStatus: profile?.subscription_status } });

    } catch (err) {
      console.error('[LEXIS Session Error]', err);
      // A session that fails before ever connecting routes back to
      // Welcome (see endSession's wasConnectedRef check below) — without
      // this, the error text only ever lived in `status`, which is only
      // rendered inside LiveStage. That's a real bug: any pre-connection
      // failure (mic denied, SDP exchange failure, a generic token-broker
      // error) became completely invisible the moment the student landed
      // back on Welcome, with nothing telling them what went wrong or that
      // anything went wrong at all. `limit` already covers the
      // specific 403 case with its own message/CTA; this is the catch-all
      // for everything else.
      if (!isUpgradeError) {
        setSessionError(err.key || 'connect');
        reportError('Session Start Failed', err, { direction });
      }
      endSession();
    }
  };

  const forceInterrupt = () => {
    if (remoteAudioRef.current) {
      remoteAudioRef.current.pause();
      remoteAudioRef.current.currentTime = 0;
    }
    sendClientEvent({ type: 'response.cancel' });
    sendClientEvent({ type: 'output_audio_buffer.clear' });
    isAssistantSpeakingRef.current = false;
  };

  const toggleMute = () => {
    if (mediaStreamRef.current) {
      const track = mediaStreamRef.current.getAudioTracks()[0];
      if (track) {
        track.enabled = !track.enabled;
        setIsMuted(!track.enabled);
      }
    }
  };

  const toggleSpeakerMute = () => {
    if (remoteAudioRef.current) {
      remoteAudioRef.current.muted = !remoteAudioRef.current.muted;
      setIsSpeakerMuted(remoteAudioRef.current.muted);
    }
  };

  const enableAudio = () => {
    remoteAudioRef.current?.play().then(() => setAudioBlocked(false)).catch((err) => {
      console.warn('[LEXIS Audio] Manual play still failed:', err);
    });
  };

  // Only meaningful before a session starts — the running session's system
  // prompt was already picked when it connected, so this only affects the
  // *next* "Start Talking" tap. Only ever rendered (in WelcomeStage) while
  // not connected/connecting, for exactly that reason.
  const selectTargetLanguage = (lang) => {
    setTargetLanguage(lang);
    try {
      localStorage.setItem(TARGET_LANGUAGE_STORAGE_KEY, lang);
    } catch {
      // Privacy-mode localStorage throw — the choice just won't persist
      // across visits; not worth surfacing an error for.
    }
  };

  // WelcomeStage's "Cancel plan" control, after its own two-step confirm.
  // See the cancel* state declarations above for why cancelAtPeriodEnd is
  // tracked here rather than read off `profile`.
  const handleCancelPlan = useCallback(async () => {
    setCancelLoading(true);
    setCancelError(false);
    try {
      const res = await fetch(`${BACKEND_URL}/api/stripe/cancel`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${session.access_token}` }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Cancel error: ${res.status}`);
      trackEvent('plan_cancelled', { metadata: { planTier: profile?.subscription_tier } });
      setCancelAtPeriodEnd(true);
      setCancelPeriodEnd(data.currentPeriodEnd || null);
    } catch (err) {
      setCancelError(true);
      reportError('Cancel Plan Failed', err);
    } finally {
      setCancelLoading(false);
    }
  }, [session]);

  // Topics stage handler — starts the session immediately with whatever
  // was just tapped (a real topic key, or null for "Just Talk"). Moves to
  // 'live' synchronously so LiveStage's own isConnecting UI (spinner,
  // "Connecting..." status) covers the async gap, rather than showing any
  // connecting state inside TopicStage itself.
  const handlePickTopic = (topicKey) => {
    setStage('live');
    startSession(targetLanguage, topicKey);
  };

  // A caller that knows *why* the session is ending says so with
  // setSessionError or setLimit first; WelcomeStage shows both. This used to
  // take the reason as a status string, but LiveStage is the only thing that
  // renders `status` and it is unmounted below, so the reason was never seen.
  const endSession = () => {
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
      heartbeatIntervalRef.current = null;
    }
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    if (visualizerStatsTimerRef.current) {
      clearInterval(visualizerStatsTimerRef.current);
      visualizerStatsTimerRef.current = null;
    }
    if (localAudioContextRef.current) localAudioContextRef.current.close().catch(() => {});
    if (remoteAudioContextRef.current) remoteAudioContextRef.current.close().catch(() => {});
    if (mediaStreamRef.current) mediaStreamRef.current.getTracks().forEach(t => t.stop());
    if (dcRef.current) dcRef.current.close();
    if (pcRef.current) pcRef.current.close();
    if (remoteAudioRef.current) {
      remoteAudioRef.current.pause();
      remoteAudioRef.current.srcObject = null;
      remoteAudioRef.current.remove();
    }

    pcRef.current = null;
    mediaStreamRef.current = null;
    dcRef.current = null;
    localAudioContextRef.current = null;
    remoteAudioContextRef.current = null;
    localAnalyserRef.current = null;
    remoteAnalyserRef.current = null;
    remoteAudioRef.current = null;
    isAssistantSpeakingRef.current = false;
    setVoiceState('idle');
    setStatus(t.status.ended);
    setAudioLevel(0);
    setTutorLevel(0);
    setTutorMouth({ openness: 0, visemes: emptyVisemes() });
    setAudioBlocked(false);

    // Route to the next stage based on whether a real conversation
    // actually happened this attempt, not on `stage` itself (a stale-
    // closure read here — see wasConnectedRef's own comment above).
    if (wasConnectedRef.current) {
      wasConnectedRef.current = false;
      setStage('feedback');
    } else {
      setStage('welcome');
    }
  };

  // Defensive fallback only — App.jsx's router guarantees a session exists
  // before this component ever mounts.
  if (!session) {
    return <div className="min-h-[100dvh] bg-lexis-navy" />;
  }

  if (stage === 'topics') {
    return <TopicStage t={t} onBack={() => setStage('welcome')} onPickTopic={handlePickTopic} />;
  }

  if (stage === 'live') {
    return (
      <LiveStage
        t={t}
        voiceState={voiceState}
        isConnected={isConnected}
        isConnecting={isConnecting}
        status={status}
        tutorLevel={tutorLevel}
        tutorMouth={tutorMouth}
        audioLevel={audioLevel}
        canvasRef={canvasRef}
        transcripts={spokenLines(transcripts)}
        transcriptContainerRef={transcriptContainerRef}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        isSpeakerMuted={isSpeakerMuted}
        onToggleSpeakerMute={toggleSpeakerMute}
        onInterrupt={forceInterrupt}
        onEndCall={() => endSession()}
        audioBlocked={audioBlocked}
        onEnableAudio={enableAudio}
      />
    );
  }

  if (stage === 'feedback') {
    return (
      <FeedbackStage
        feedback={feedback}
        feedbackLoading={feedbackLoading}
        feedbackError={feedbackError}
        // Safe to read directly here (not via state): frozen at session
        // start and only ever changes on the *next* startSession() call,
        // which can't happen again until this stage is left.
        direction={sessionDirectionRef.current}
        onPracticeAgain={() => setStage('topics')}
        onDone={() => setStage('welcome')}
      />
    );
  }

  if (stage === 'history') {
    return (
      <HistoryStage
        t={t}
        history={history}
        historyLoading={historyLoading}
        historyError={historyError}
        onBack={() => setStage('welcome')}
      />
    );
  }

  // stage === 'welcome'
  return (
    <WelcomeStage
      t={t}
      onSwitchLang={switchUiLang}
      targetLanguage={targetLanguage}
      onSelectLanguage={selectTargetLanguage}
      onStartTalking={() => setStage('topics')}
      profile={profile}
      justPaid={justPaid}
      justSponsored={justSponsored}
      limit={limit}
      sessionError={sessionError}
      onDismissSessionError={() => setSessionError('')}
      onViewPricing={() => navigateTo(uiLang === 'th' ? '/th/pricing' : '/pricing')}
      onViewHistory={() => setStage('history')}
      onSignOut={() => { endSession(); signOut(); }}
      onGoHome={() => navigateTo(uiLang === 'th' ? '/th' : '/')}
      onCancelPlan={handleCancelPlan}
      cancelLoading={cancelLoading}
      cancelError={cancelError}
      cancelAtPeriodEnd={cancelAtPeriodEnd}
      cancelPeriodEnd={cancelPeriodEnd}
    />
  );
}
