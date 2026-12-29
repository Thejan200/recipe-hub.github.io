import '../vendor/cookieconsent.umd.js?v=1';

const adsterraSlotId = 'container-efbe94065ccd9bff712d56fa411179af';

const consentHealth = window.BiteSparksConsentHealth || {
  state: 'checking',
  markReady() { if (this.state === 'checking') this.state = 'ready'; },
  disable() { this.state = 'blocked'; }
};
window.BiteSparksConsentHealth = consentHealth;

const adsConsentGranted = () => (
  consentHealth.state === 'ready' &&
  CookieConsent.acceptedCategory('ads')
);

const isRecipeDetailPage = () => /^\/recipes\/[^/]+\/?$/.test(window.location.pathname);
const isRecipeCollectionPage = () => (
  ['/', '/index.html', '/recipes/', '/recipes.html', '/category.html'].includes(window.location.pathname) ||
  /^\/categories\/[^/]+\/?$/.test(window.location.pathname)
);

const isWhoPage = () => window.location.pathname === '/whos-thejan-mahakumbura.html';

// Pages that previously had only the Social Bar (no in-page ad slot).
const isCategoriesIndexPage = () => window.location.pathname === '/categories.html';
const isCategoryDetailPage = () => /^\/categories\/[^/]+\/?$/.test(window.location.pathname);
const isStoriesIndexPage = () => ['/stories/', '/stories/index.html'].includes(window.location.pathname);
const isBooksPage = () => window.location.pathname === '/books.html';
const isSavedPage = () => window.location.pathname === '/favorites.html';

// Run a callback once a placeholder is near the viewport, so below-fold
// ad scripts are not requested until a visitor is about to see the slot.
const whenNearViewport = (element, callback) => {
  if (!('IntersectionObserver' in window)) {
    callback();
    return;
  }
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    callback();
  }, { rootMargin: '400px 0px' });
  observer.observe(element);
};

const collectionAdAnchor = () => {
  if (window.location.pathname === '/') {
    return document.querySelector('#featured')?.closest('section') || null;
  }

  return document.querySelector('main .recipe-grid')?.closest('section') || null;
};

const loadAdsterraNativeBanner = () => {
  if (!adsConsentGranted() || document.getElementById(adsterraSlotId)) return;
  const relatedRecipes = document.querySelector('section.related');
  const collectionAnchor = isRecipeCollectionPage() ? collectionAdAnchor() : null;
  const whoAnchor = isWhoPage() ? document.getElementById('how-bitesparks-works') : null;
  const bottomAnchor = isCategoriesIndexPage()
    ? document.querySelector('main .categories-section')
    : isStoriesIndexPage()
      ? document.querySelector('main .stories-pagination') || document.querySelector('main .stories-grid')
      : null;
  if (!isRecipeDetailPage() && !collectionAnchor && !whoAnchor && !bottomAnchor) return;

  const placement = document.createElement('section');
  placement.id = 'adsterra-native-placement';
  placement.className = isRecipeDetailPage()
    ? 'section adsterra-native-placement'
    : 'adsterra-native-placement adsterra-native-placement--collection';
  placement.setAttribute('aria-label', 'Sponsored recommendations');
  placement.innerHTML = '<p class="eyebrow">SPONSORED</p><div id="' + adsterraSlotId + '"></div>';
  if (isRecipeDetailPage()) {
    if (!relatedRecipes) return;
    relatedRecipes.before(placement);
  } else if (whoAnchor) {
    whoAnchor.before(placement);
  } else if (bottomAnchor) {
    bottomAnchor.after(placement);
  } else {
    collectionAnchor.after(placement);
  }

  const injectNativeScript = () => {
    if (!adsConsentGranted() || document.getElementById('adsterra-native-script')) return;
    const adsterraTag = document.createElement('script');
    adsterraTag.id = 'adsterra-native-script';
    adsterraTag.async = true;
    adsterraTag.dataset.cfasync = 'false';
    adsterraTag.src = 'https://bauval.org/21/efbe94065ccd9bff712d56fa411179af';
    document.head.append(adsterraTag);
  };
  // The new bottom-of-page slots load lazily; existing placements keep
  // their current immediate loading.
  if (bottomAnchor) {
    whenNearViewport(placement, injectNativeScript);
  } else {
    injectNativeScript();
  }
};

const removeAdsterraNativeBanner = () => {
  document.getElementById('adsterra-native-script')?.remove();
  document.getElementById('adsterra-native-placement')?.remove();
};

const loadAdsterraSocialBar = () => {
  if (!adsConsentGranted() || document.getElementById('adsterra-social-bar-script')) return;

  const socialBarTag = document.createElement('script');
  socialBarTag.id = 'adsterra-social-bar-script';
  socialBarTag.dataset.cfasync = 'false';
  socialBarTag.src = 'https://bauval.org/14/d3619c39d8561616811b85987812d5ae';
  document.body.append(socialBarTag);
};

const removeAdsterraSocialBar = () => {
  document.getElementById('adsterra-social-bar-script')?.remove();
};

const adsterraDisplayBannerId = 'adsterra-300x250-placement';

const loadAdsterraDisplayBanner = () => new Promise(resolve => {
  if (!adsConsentGranted() || document.getElementById(adsterraDisplayBannerId)) {
    resolve();
    return;
  }
  if (!isRecipeDetailPage()) {
    resolve();
    return;
  }

  const recipeLayout = document.querySelector('article.recipe-layout');
  if (!recipeLayout) {
    resolve();
    return;
  }

  const placement = document.createElement('section');
  placement.id = adsterraDisplayBannerId;
  placement.className = 'section adsterra-display-banner';
  placement.setAttribute('aria-label', 'Sponsored advertisement');
  placement.innerHTML = '<p class="eyebrow">SPONSORED</p>';
  recipeLayout.after(placement);

  window.atOptions = {
    key: '3c1d3488183269fd969b29cf99f596b6',
    format: 'iframe',
    height: 250,
    width: 300,
    params: {}
  };

  const bannerTag = document.createElement('script');
  bannerTag.id = 'adsterra-300x250-script';
  bannerTag.src = 'https://bauval.org/22/3c1d3488183269fd969b29cf99f596b6';
  bannerTag.async = false;
  bannerTag.addEventListener('load', resolve, { once: true });
  bannerTag.addEventListener('error', resolve, { once: true });
  placement.append(bannerTag);
});

const removeAdsterraDisplayBanner = () => {
  document.getElementById(adsterraDisplayBannerId)?.remove();
  document.getElementById('adsterra-300x250-script')?.remove();
};

const adsterraLeaderboardId = 'adsterra-728x90-placement';

const loadAdsterraLeaderboard = async () => {
  if (!adsConsentGranted() || document.getElementById(adsterraLeaderboardId)) return;
  if (!window.matchMedia('(min-width: 1024px)').matches) return;
  if (!isRecipeDetailPage()) return;

  await loadAdsterraDisplayBanner();

  const recipeHero = document.querySelector('section.recipe-hero');
  if (!recipeHero) return;

  const placement = document.createElement('section');
  placement.id = adsterraLeaderboardId;
  placement.className = 'section adsterra-leaderboard';
  placement.setAttribute('aria-label', 'Sponsored advertisement');
  placement.innerHTML = '<p class="eyebrow">SPONSORED</p>';
  recipeHero.after(placement);

  window.atOptions = {
    key: 'bac05364c58cdb5e1741a23ef2a8ba83',
    format: 'iframe',
    height: 90,
    width: 728,
    params: {}
  };

  const bannerTag = document.createElement('script');
  bannerTag.id = 'adsterra-728x90-script';
  bannerTag.src = 'https://bauval.org/22/bac05364c58cdb5e1741a23ef2a8ba83';
  bannerTag.async = false;
  placement.append(bannerTag);
};

const removeAdsterraLeaderboard = () => {
  document.getElementById(adsterraLeaderboardId)?.remove();
  document.getElementById('adsterra-728x90-script')?.remove();
};

// Responsive display slots for the pages above, reusing only the existing
// Adsterra units already used on recipe pages: 728x90 on desktop and
// 300x250 on smaller screens (there is no 320x50 unit in this repo).
const adsterraDisplayUnits = {
  leaderboard: { key: 'bac05364c58cdb5e1741a23ef2a8ba83', width: 728, height: 90 },
  rectangle: { key: '3c1d3488183269fd969b29cf99f596b6', width: 300, height: 250 }
};

const loadResponsiveDisplayAd = ({ id, anchor, position = 'after', unit, lazy = false, inFeed = false }) => {
  if (!adsConsentGranted() || !anchor || document.getElementById(id)) return;
  const chosenUnit = unit || (window.matchMedia('(min-width: 1024px)').matches
    ? adsterraDisplayUnits.leaderboard
    : adsterraDisplayUnits.rectangle);

  const placement = document.createElement('section');
  placement.id = id;
  placement.className = 'adsterra-responsive-placement'
    + (chosenUnit === adsterraDisplayUnits.leaderboard ? ' adsterra-responsive-placement--leaderboard' : ' adsterra-responsive-placement--rectangle')
    + (inFeed ? ' adsterra-responsive-placement--in-feed' : '');
  placement.setAttribute('aria-label', 'Advertisement');
  placement.innerHTML = '<p class="eyebrow">Advertisement</p>';
  if (position === 'before') {
    anchor.before(placement);
  } else {
    anchor.after(placement);
  }

  const injectDisplayScript = () => {
    if (!adsConsentGranted() || placement.querySelector('script')) return;
    window.atOptions = {
      key: chosenUnit.key,
      format: 'iframe',
      height: chosenUnit.height,
      width: chosenUnit.width,
      params: {}
    };
    const bannerTag = document.createElement('script');
    bannerTag.src = 'https://bauval.org/22/' + chosenUnit.key;
    bannerTag.async = false;
    placement.append(bannerTag);
  };
  if (lazy) {
    whenNearViewport(placement, injectDisplayScript);
  } else {
    injectDisplayScript();
  }
};

const loadPageDisplayAds = () => {
  if (!adsConsentGranted()) return;
  if (isCategoriesIndexPage()) {
    // Below the page header, above the category groups.
    loadResponsiveDisplayAd({
      id: 'adsterra-responsive-categories',
      anchor: document.querySelector('main .categories-head')
    });
  } else if (isCategoryDetailPage()) {
    // In-feed after the 8th recipe card; the existing native slot below
    // the full grid stays as the bottom placement. Small categories
    // keep only that bottom slot.
    const cards = document.querySelectorAll('main .recipe-grid .recipe-card');
    if (cards.length > 8) {
      loadResponsiveDisplayAd({
        id: 'adsterra-responsive-category-in-feed',
        anchor: cards[7],
        unit: adsterraDisplayUnits.rectangle,
        lazy: true,
        inFeed: true
      });
    }
  } else if (isStoriesIndexPage()) {
    // Below the stories intro, above the stories grid.
    loadResponsiveDisplayAd({
      id: 'adsterra-responsive-stories',
      anchor: document.querySelector('main .stories-landing__intro')
    });
  } else if (isBooksPage()) {
    // Below the book cards, so buying links are never pushed or covered.
    loadResponsiveDisplayAd({
      id: 'adsterra-responsive-books',
      anchor: document.querySelector('main .book-row'),
      lazy: true
    });
  } else if (isSavedPage()) {
    // Below the saved-recipes section, including its empty state.
    loadResponsiveDisplayAd({
      id: 'adsterra-responsive-saved',
      anchor: document.querySelector('main .section'),
      lazy: true
    });
  }
};

const removeResponsiveDisplayAds = () => {
  document.querySelectorAll('[id^="adsterra-responsive-"]').forEach(node => node.remove());
};

const addPrivacyControl = () => {
  if (document.getElementById('cookie-settings-control')) return;

  const button = document.createElement('button');
  button.id = 'cookie-settings-control';
  button.type = 'button';
  button.className = 'cookie-settings-button';
  button.textContent = 'Cookie settings';
  button.setAttribute('aria-label', 'Manage cookie preferences');
  button.addEventListener('click', () => CookieConsent.showPreferences());

  const footer = document.querySelector('.site-footer .footer-bottom, footer .footer-bottom');
  if (footer) {
    footer.append(' · ', button);
    return;
  }

  document.body.append(button);
};

const addPrivacyControlStyles = () => {
  if (document.getElementById('cookie-settings-control-styles')) return;

  const style = document.createElement('style');
  style.id = 'cookie-settings-control-styles';
  style.textContent = `
    .adsterra-display-banner,
    .adsterra-leaderboard {
      align-items: center;
      display: flex;
      flex-direction: column;
      margin: 2rem auto;
      text-align: center;
      width: 100%;
    }

    .adsterra-display-banner > iframe,
    .adsterra-display-banner iframe,
    .adsterra-leaderboard > iframe,
    .adsterra-leaderboard iframe {
      display: block;
      margin-inline: auto !important;
      max-width: 100%;
    }

    .adsterra-display-banner > div,
    .adsterra-leaderboard > div {
      margin-inline: auto !important;
    }

    .adsterra-native-placement--collection {
      width: min(1160px, calc(100% - 40px));
      margin: 38px auto 54px;
      padding: 22px 0 0;
      border-top: 1px solid var(--line);
    }

    .adsterra-native-placement--collection .eyebrow {
      margin-bottom: 14px;
    }

    @media (max-width: 520px) {
      .adsterra-native-placement--collection {
        width: min(100% - 28px, 1160px);
        margin: 28px auto 42px;
      }
    }

    .adsterra-responsive-placement {
      align-items: center;
      display: flex;
      flex-direction: column;
      margin: 2rem auto;
      text-align: center;
      width: min(1160px, calc(100% - 40px));
    }

    .adsterra-responsive-placement--leaderboard {
      min-height: 118px;
    }

    .adsterra-responsive-placement--rectangle {
      min-height: 278px;
    }

    .adsterra-responsive-placement--in-feed {
      grid-column: 1 / -1;
      margin: 0.5rem auto;
      width: 100%;
    }

    .adsterra-responsive-placement .eyebrow {
      margin-bottom: 10px;
    }

    .adsterra-responsive-placement > iframe,
    .adsterra-responsive-placement iframe {
      display: block;
      margin-inline: auto !important;
      max-width: 100%;
    }

    @media (max-width: 520px) {
      .adsterra-responsive-placement {
        width: min(100% - 28px, 1160px);
      }
    }

    .cookie-settings-button {
      appearance: none;
      background: transparent;
      border: 0;
      color: inherit;
      cursor: pointer;
      font: inherit;
      padding: 0;
      text-decoration: underline;
      text-underline-offset: 0.16em;
    }

    .cookie-settings-button:hover {
      color: #f4d15d;
    }

    .cookie-settings-button:focus-visible {
      border-radius: 2px;
      outline: 2px solid currentColor;
      outline-offset: 3px;
    }
  `;
  document.head.append(style);
};

// Ad placement styles must load for every visitor, including those with saved consent.
addPrivacyControlStyles();
// The footer is already in the document when this module runs, so the privacy
// control must not depend on a CookieConsent modal lifecycle callback.
addPrivacyControl();

// CookieConsent invokes onConsent while it initializes. Mark the local consent
// bridge ready first so a visitor's saved Advertising choice can load ads on the
// initial page view instead of requiring a manual preference change.
window.BiteSparksConsentHealth?.markReady();

CookieConsent.run({
  mode: 'opt-in',
  revision: 6,
  manageScriptTags: true,
  autoClearCookies: true,
  respectGpc: true,
  cookie: {
    name: 'bitesparks_cookie_consent',
    expiresAfterDays: 182,
    sameSite: 'Lax'
  },
  guiOptions: {
    consentModal: { layout: 'cloud inline', position: 'bottom center', equalWeightButtons: true },
    preferencesModal: { layout: 'box', equalWeightButtons: true }
  },
  categories: {
    necessary: { enabled: true, readOnly: true },
    ads: {}
  },
  language: {
    default: 'en',
    translations: {
      en: {
        consentModal: {
          title: 'Your privacy matters',
          description: 'We use essential cookies to make BiteSparks work. With your permission, we may also use advertising technologies to show relevant ads.',
          acceptAllBtn: 'Accept all',
          acceptNecessaryBtn: 'Reject all',
          showPreferencesBtn: 'Manage preferences',
          footer: '<a href="/cookie-policy.html">Cookie Policy</a><a href="/privacy.html">Privacy Policy</a>'
        },
        preferencesModal: {
          title: 'Cookie preferences',
          acceptAllBtn: 'Accept all',
          acceptNecessaryBtn: 'Reject all',
          savePreferencesBtn: 'Save preferences',
          closeIconLabel: 'Close',
          sections: [
            { title: 'Your privacy choices', description: 'Choose which optional technologies BiteSparks may use. You can change your choices at any time.' },
            { title: 'Strictly necessary', description: 'These are required for core site functions and cannot be switched off.', linkedCategory: 'necessary' },
            { title: 'Advertising', description: 'These may be used by advertising partners to show and measure relevant ads. Advertising technology remains off unless you allow it.', linkedCategory: 'ads' },
            { title: 'More information', description: 'Read our <a href="/cookie-policy.html">Cookie Policy</a> and <a href="/privacy.html">Privacy Policy</a>.' }
          ]
        }
      }
    }
  },
  onConsent: () => {
    queueMicrotask(async () => {
      loadAdsterraNativeBanner();
      loadAdsterraSocialBar();
      await loadAdsterraDisplayBanner();
      await loadAdsterraLeaderboard();
      loadPageDisplayAds();
    });
  },
  onChange: ({ changedCategories }) => {
    if (!changedCategories.includes('ads')) return;
    queueMicrotask(async () => {
      if (adsConsentGranted()) {
        loadAdsterraNativeBanner();
        loadAdsterraSocialBar();
        await loadAdsterraDisplayBanner();
        await loadAdsterraLeaderboard();
        loadPageDisplayAds();
      } else {
        removeAdsterraNativeBanner();
        removeAdsterraSocialBar();
        removeAdsterraDisplayBanner();
        removeAdsterraLeaderboard();
        removeResponsiveDisplayAds();
        window.location.reload();
      }
    });
  },
  onModalReady: () => {
    addPrivacyControlStyles();
    addPrivacyControl();
  }
});
