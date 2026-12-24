// frontend/src/App.jsx — client-side router
import React, { useState, useEffect, lazy, Suspense } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { rememberPathLang } from './lib/uiLang';
import InstallPrompt from './components/InstallPrompt';
import LandingPage from './pages/LandingPage';
import PricingPage from './pages/PricingPage';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';
import RefundPage from './pages/RefundPage';
import CommunityPage from './pages/CommunityPage';
import InterviewEnglishPage from './pages/InterviewEnglishPage';
import EverydayEnglishPage from './pages/EverydayEnglishPage';
import TravelEnglishPage from './pages/TravelEnglishPage';
import HospitalityEnglishPage from './pages/HospitalityEnglishPage';
import BusinessEnglishPage from './pages/BusinessEnglishPage';

// The signed-in surfaces load as separate chunks (17 Dec 2026): LexisApp
// carries the Realtime/WebRTC client, the avatar and the session UI, and
// none of it is needed by a marketing visitor. Only these three are lazy,
// on purpose. main.jsx mounts with createRoot, not hydrateRoot, so every
// page replaces its prerendered HTML on load: a lazy MARKETING page would
// blank the prerendered content until its chunk arrived. /app, /studio and
// /auth are served from the empty app-shell.html (never prerendered, see
// vercel.json's rewrites), so a loading state there costs nothing new.
const AuthPage = lazy(() => import('./pages/AuthPage'));
const LexisApp = lazy(() => import('./pages/LexisApp'));
const StudioPage = lazy(() => import('./pages/StudioPage'));

function AppLoading() {
  return (
    <div className="min-h-[100dvh] bg-slate-950 text-slate-400 font-mono text-xs flex items-center justify-center">
      Loading LEXIS…
    </div>
  );
}

// Seven routes still don't warrant a full router dependency. Every page
// receives navigateTo(path). Auth-gating for /app lives here, once,
// rather than each page re-deriving "am I allowed to render?" from
// useAuth() itself.

// The switch below matches currentPath exactly, and dist/th/index.html
// (a real directory, per prerender.mjs's output layout — same as every
// other route) is what a static host serves for BOTH /th and /th/.
// Caught while verifying Stage 4: a request/bookmark/crawler hit on the
// trailing-slash form fell through to the English default because '/th/'
// !== '/th'. Not new to /th specifically — /pricing/, /terms/, etc. had
// the same gap since Stage 1 — fixed once here for every route rather
// than only the two this PR adds.
function normalizePath(path) {
  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
}

function RouteController() {
  const [currentPath, setCurrentPath] = useState(normalizePath(window.location.pathname));

  const navigateTo = (path) => {
    window.history.pushState({}, '', path);
    setCurrentPath(normalizePath(path));
  };

  // /auth and /app have no /th twin, so what the visitor was reading has to
  // be carried over to them. See lib/uiLang.js.
  useEffect(() => { rememberPathLang(currentPath); }, [currentPath]);

  useEffect(() => {
    const handlePopState = () => setCurrentPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // The install bar lives here, not beside <RouteController /> in App,
  // because App never re-renders on navigation: navigateTo is pushState +
  // this component's state. Rendered from App it read the path once at
  // load, so a visitor who moved on to /auth still got the bar over the
  // sign-in form, and one who switched to /th kept the English copy
  // (Codex review on PR #162).
  return (
    <>
      <RouteView currentPath={currentPath} navigateTo={navigateTo} />
      <InstallPrompt path={currentPath} />
    </>
  );
}

function RouteView({ currentPath, navigateTo }) {
  const { user, loading } = useAuth();

  // Per-route <title>/<meta>/canonical/JSON-LD is now each page's own
  // job (see frontend/src/lib/useSeo.js) — this used to be one lookup
  // table here, but that only ever covered <title>, and prerender.mjs
  // needs the real per-page description/canonical/JSON-LD to be set by
  // the same component it's snapshotting, not a separate router-level table.

  // Only /app needs a definitive signed-in/out answer before it can decide
  // what to render. Gating every route (including the public landing page)
  // behind the initial Supabase session check means every marketing visitor
  // — the entire point of a landing page — sees a blank loading spinner
  // before the hero ever paints, for an auth check they don't need.
  // /studio (Higgsfield video generation, 23 Sep 2026) is gated exactly
  // like /app: signed out shows the sign-in form. Whether the signed-in
  // account may actually generate is the backend's call, not this router's.
  if (currentPath === '/app' || currentPath === '/studio') {
    if (loading) return <AppLoading />;
    return (
      <Suspense fallback={<AppLoading />}>
        {!user
          ? <AuthPage navigateTo={navigateTo} />
          : currentPath === '/studio' ? <StudioPage navigateTo={navigateTo} /> : <LexisApp navigateTo={navigateTo} />}
      </Suspense>
    );
  }

  switch (currentPath) {
    case '/pricing':
      return <PricingPage navigateTo={navigateTo} />;
    // Real Thai-language routes (Stage 4 of the remediation brief) — not
    // a client-side toggle over '/' and '/pricing', separate indexable
    // URLs with their own <html lang>, canonical, and reciprocal hreflang
    // (see LandingPage.jsx/PricingPage.jsx's useSeo calls). Same
    // components, `lang="th"` prop drives which copy renders.
    case '/th':
      return <LandingPage navigateTo={navigateTo} lang="th" />;
    case '/th/pricing':
      return <PricingPage navigateTo={navigateTo} lang="th" />;
    case '/auth':
      return <Suspense fallback={<AppLoading />}><AuthPage navigateTo={navigateTo} /></Suspense>;
    case '/terms':
      return <TermsPage navigateTo={navigateTo} />;
    case '/privacy':
      return <PrivacyPage navigateTo={navigateTo} />;
    case '/refund':
      return <RefundPage navigateTo={navigateTo} />;
    case '/community':
      return <CommunityPage navigateTo={navigateTo} />;
    case '/practice/interview-english':
      return <InterviewEnglishPage navigateTo={navigateTo} />;
    case '/practice/everyday-english':
      return <EverydayEnglishPage navigateTo={navigateTo} />;
    case '/practice/travel-english':
      return <TravelEnglishPage navigateTo={navigateTo} />;
    case '/practice/business-english':
      return <BusinessEnglishPage navigateTo={navigateTo} />;
    case '/practice/hospitality-english':
      return <HospitalityEnglishPage navigateTo={navigateTo} />;
    // Five more real Thai routes (22 Aug 2026, direct request — "there
    // shoukd be a language toggle on each page too"): same pattern as
    // /th and /th/pricing above, same components, lang="th" prop. Terms/
    // Privacy/Refund intentionally not included in this batch — see
    // those pages' own scope notes for why legal-page translation is
    // being held for a separate pass.
    case '/th/community':
      return <CommunityPage navigateTo={navigateTo} lang="th" />;
    case '/th/practice/interview-english':
      return <InterviewEnglishPage navigateTo={navigateTo} lang="th" />;
    case '/th/practice/everyday-english':
      return <EverydayEnglishPage navigateTo={navigateTo} lang="th" />;
    case '/th/practice/travel-english':
      return <TravelEnglishPage navigateTo={navigateTo} lang="th" />;
    case '/th/practice/business-english':
      return <BusinessEnglishPage navigateTo={navigateTo} lang="th" />;
    case '/th/practice/hospitality-english':
      return <HospitalityEnglishPage navigateTo={navigateTo} lang="th" />;
    default:
      return <LandingPage navigateTo={navigateTo} />;
  }
}

export default function App() {
  return (
    <AuthProvider>
      <RouteController />
    </AuthProvider>
  );
}
