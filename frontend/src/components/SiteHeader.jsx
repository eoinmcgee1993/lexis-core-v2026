// frontend/src/components/SiteHeader.jsx
//
// The one header every public page uses (19 Dec 2026). The homepage
// redesign gave it a dark ink band; the owner then asked for the Pricing,
// Community and practice pages "in line with the new homepage". Before
// this, each page carried its own copy of a pale header with a "← Home"
// link, the logo in the middle and a language toggle, four slightly
// different versions of the same thing. One component now, so they can't
// drift apart again.
//
// The logo is the way home (the "← Home" link it replaces said the same
// thing twice). Community sits first in the nav because the owner wants
// the community "emphasised" across the site, not only on the homepage.
//
// Phone width: Community, Pricing and the language globe must fit at 375px
// next to the logo (re-audit: never hide Pricing on phones), so "Get
// started" hides below `sm`; every page has its own call to action in the
// body.
//
// altPath: the same page in the other display language, or null where the
// page exists in English only (the legal pages).
import React from 'react';
import { Globe } from 'lucide-react';
import LexisMark from './LexisMark';
import AppLink from './AppLink';

const LABELS = {
  en: { community: 'Community', pricing: 'Pricing', start: 'Try LEXIS free', home: 'LEXIS home', toThai: 'Switch page language to Thai' },
  th: { community: 'Community', pricing: 'ราคา', start: 'ลองคุยกับ LEXIS ฟรี', home: 'หน้าแรก LEXIS', toEnglish: 'Switch page language to English' }
};

export default function SiteHeader({ lang = 'en', navigateTo, altPath = null, showStart = true }) {
  const t = LABELS[lang] || LABELS.en;
  const home = lang === 'th' ? '/th' : '/';
  return (
    <div className="bg-lexis-ink text-white">
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-2">
        <AppLink to={home} navigateTo={navigateTo} aria-label={t.home} className="flex items-center gap-2 sm:gap-3 min-w-0 min-h-[44px]">
          {/* The ink tile on an ink ground: a hairline ring keeps its edge. */}
          <LexisMark className="w-10 h-10 flex-shrink-0 rounded-[24%] ring-1 ring-white/20" />
          <span className="text-lg sm:text-xl font-display font-semibold whitespace-nowrap">LEXIS</span>
        </AppLink>
        <nav className="flex items-center gap-1 sm:gap-5 flex-shrink-0 text-xs sm:text-sm">
          <AppLink to={lang === 'th' ? '/th/community' : '/community'} navigateTo={navigateTo} className="flex items-center min-h-[44px] px-1.5 text-white/85 hover:text-white">
            {t.community}
          </AppLink>
          <AppLink to={lang === 'th' ? '/th/pricing' : '/pricing'} navigateTo={navigateTo} className="flex items-center min-h-[44px] px-1.5 text-white/85 hover:text-white">
            {t.pricing}
          </AppLink>
          {altPath && (
            <AppLink
              to={altPath} navigateTo={navigateTo}
              aria-label={lang === 'en' ? LABELS.en.toThai : LABELS.th.toEnglish}
              className="flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-1.5 text-white/85 hover:text-white"
            >
              <Globe className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{lang === 'en' ? 'ไทย' : 'English'}</span>
            </AppLink>
          )}
          {showStart && (
            <button
              type="button"
              onClick={() => navigateTo('/app')}
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] bg-lexis-action hover:bg-lexis-action-dark text-lexis-navy font-semibold rounded-full whitespace-nowrap transition-colors"
            >
              {t.start}
            </button>
          )}
        </nav>
      </header>
    </div>
  );
}
