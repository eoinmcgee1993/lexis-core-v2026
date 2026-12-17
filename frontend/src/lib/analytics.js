// frontend/src/lib/analytics.js
//
// First-party, privacy-respecting analytics — no third-party script, no
// cookies, no cross-site tracking, no external network destination at
// all (every event is a fire-and-forget POST to our own backend, which
// was already in the CSP's connect-src for other reasons — this needed
// zero CSP changes). See backend/supabase-schema.sql's analytics_events
// table for where these land, and PrivacyPage.jsx's "What else is
// stored" section for the plain-language disclosure this exists to keep
// accurate — if you add a new event here, that section needs updating
// too, not just this file.
//
// sessionId is a random id kept in sessionStorage only (cleared when the
// tab closes) — enough to de-duplicate a funnel within one visit, not a
// persistent tracking identifier across visits the way a cookie or
// localStorage id would be.
// Imported on demand, not statically: a static import here pulled the whole
// Supabase client back into the main bundle (see AuthContext.jsx, 17 Dec 2026).

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
const SESSION_KEY = 'lexis_analytics_session';

function getSessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    // Privacy-mode sessionStorage throw — group these together under one
    // fixed id rather than dropping the event; still fine for aggregate
    // counts, just not for funnel de-duplication within that one visit.
    return 'no-storage';
  }
}

// Where this visit came from, read once per visit and then reused, so a
// signup three pages later still carries the source of the link that
// brought the visitor in. utm_* for ads and posts, ?ref= for partners and
// outreach emails, otherwise the referring site's hostname (never its full
// URL, which can carry someone else's search terms or ids). Kept in
// sessionStorage like the session id: it ends with the tab, it is a label
// on a link, not an identifier for a person.
const SOURCE_KEY = 'lexis_visit_source';

function getVisitSource() {
  try {
    const stored = sessionStorage.getItem(SOURCE_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* fall through and derive it again */ }

  const source = {};
  try {
    const params = new URLSearchParams(window.location.search);
    const src = params.get('utm_source') || params.get('ref');
    if (src) source.src = src;
    if (params.get('utm_medium')) source.med = params.get('utm_medium');
    if (params.get('utm_campaign')) source.cmp = params.get('utm_campaign');
    // utm_content names the one post or ad the link was on (Oct 2026: the
    // posting queue and ad kits put a per-post id there).
    // Without it a campaign is the finest grain we can see, and twenty
    // videos in one campaign can't be told apart. Like the others it is a
    // label we chose when building the link, held to the same slug alphabet
    // and 60-char cap server-side (SOURCE_KEYS in backend/app.mjs), which
    // is where the trust boundary is; nothing is cleaned here.
    if (params.get('utm_content')) source.cnt = params.get('utm_content');
    if (document.referrer) {
      const host = new URL(document.referrer).hostname;
      if (host && host !== window.location.hostname) source.refHost = host;
    }
  } catch { /* malformed referrer: the visit is simply unattributed */ }

  try { sessionStorage.setItem(SOURCE_KEY, JSON.stringify(source)); } catch { /* private mode */ }
  return source;
}

// Fire-and-forget by design — telemetry must never surface an error to
// the user or block whatever real action (checkout, cancel, sign-up)
// triggered it. `keepalive: true` lets the request actually complete even
// when it's fired right before a navigation (e.g. checkout_started, right
// before redirecting to Stripe).
export function trackEvent(event, { path, lang, metadata } = {}) {
  // scripts/prerender.mjs actually mounts every route in a real headless
  // Chromium as part of every `npm run build` — including this hook's own
  // pageview effect — which would otherwise fire a real event to
  // production analytics on every single build/deploy, not just real
  // visits. navigator.webdriver is true for Puppeteer/Playwright's
  // automated Chromium (both of which that script uses) and false for a
  // genuine visitor's browser — caught by actually testing a real build
  // locally, not assumed.
  if (typeof navigator !== 'undefined' && navigator.webdriver) return;

  (async () => {
    let authHeader = {};
    try {
      const { supabase } = await import('./supabaseClient');
      const { data } = await supabase.auth.getSession();
      if (data?.session) authHeader = { Authorization: `Bearer ${data.session.access_token}` };
    } catch {
      // Not expected to throw, but this is telemetry — nothing here
      // should ever be allowed to break the app over its own failure.
    }

    // The visit source is spread LAST so it always wins: it is the one
    // attribution for the whole tab, and a call site that happened to send
    // its own src or cnt (say, to tag which share card) would otherwise
    // split one visit's funnel across two rows of docs/marketing-report.sql.
    // No caller sends those keys today; this keeps it that way by design.
    fetch(`${BACKEND_URL}/api/analytics/event`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader },
      body: JSON.stringify({ event, path, lang, sessionId: getSessionId(), metadata: { ...metadata, ...getVisitSource() } }),
      keepalive: true
    }).catch(() => {});
  })();
}
