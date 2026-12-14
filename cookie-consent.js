/* Iska Design – obsługa zgód cookies i Google Analytics 4 */
(() => {
  'use strict';

  const CONSENT_KEY = 'iska_cookie_consent_v1';
  const CONSENT_LIFETIME = 180 * 24 * 60 * 60 * 1000; // 6 miesięcy
  const GA_ID = 'G-Y5N2KQ3DDZ';

  const banner = document.getElementById('cookie-banner');
  const settingsPanel = document.getElementById('cookie-settings');
  const analyticsCheckbox = document.getElementById('cookie-analytics');
  const acceptButton = document.getElementById('cookie-accept-all');
  const rejectButton = document.getElementById('cookie-reject');
  const openSettingsButton = document.getElementById('cookie-open-settings');
  const saveSettingsButton = document.getElementById('cookie-save-settings');
  const openPreferencesButton = document.getElementById('cookie-open-preferences');

  if (!banner || !settingsPanel || !analyticsCheckbox) return;

  function readConsent() {
    try {
      const saved = JSON.parse(localStorage.getItem(CONSENT_KEY));
      if (
        saved &&
        saved.version === 1 &&
        typeof saved.analytics === 'boolean' &&
        typeof saved.expiresAt === 'number' &&
        saved.expiresAt > Date.now()
      ) {
        return saved;
      }
      localStorage.removeItem(CONSENT_KEY);
    } catch (error) {
      // Gdy localStorage jest niedostępny, baner pokaże się ponownie przy kolejnej wizycie.
    }
    return null;
  }

  function saveConsent(analyticsAllowed) {
    const consent = {
      version: 1,
      necessary: true,
      analytics: Boolean(analyticsAllowed),
      decidedAt: new Date().toISOString(),
      expiresAt: Date.now() + CONSENT_LIFETIME
    };

    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    } catch (error) {
      // Wybór będzie obowiązywał do końca bieżącej wizyty, jeśli zapis jest zablokowany.
    }

    if (consent.analytics) {
      loadGoogleAnalytics();
    } else {
      revokeGoogleAnalytics();
    }

    closeBanner();
  }

  function loadGoogleAnalytics() {
    if (window.__iskaGoogleAnalyticsLoaded) return;
    window.__iskaGoogleAnalyticsLoaded = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };

    // Podstawowa zgoda jest domyślnie odmówiona. Analityka zostaje włączona
    // dopiero po kliknięciu przez użytkownika opcji ze zgodą.
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(script);
  }

  function revokeGoogleAnalytics() {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    }

    // Usuwamy typowe cookies GA z bieżącej domeny, jeśli zostały wcześniej zapisane.
    const cookieNames = document.cookie
      .split(';')
      .map((cookie) => cookie.trim().split('=')[0])
      .filter((name) => /^(_ga|_gid|_gat)/.test(name));

    cookieNames.forEach((name) => {
      document.cookie = name + '=; Max-Age=0; path=/';
      document.cookie = name + '=; Max-Age=0; path=/; domain=' + window.location.hostname;
      document.cookie = name + '=; Max-Age=0; path=/; domain=.iskadesign.pl';
    });
  }

  function showBanner(openSettings) {
    const currentConsent = readConsent();
    analyticsCheckbox.checked = Boolean(currentConsent && currentConsent.analytics);
    settingsPanel.hidden = !openSettings;
    banner.hidden = false;
  }

  function closeBanner() {
    banner.hidden = true;
    settingsPanel.hidden = true;
  }

  if (acceptButton) {
    acceptButton.addEventListener('click', () => saveConsent(true));
  }

  if (rejectButton) {
    rejectButton.addEventListener('click', () => saveConsent(false));
  }

  if (openSettingsButton) {
    openSettingsButton.addEventListener('click', () => {
      settingsPanel.hidden = false;
    });
  }

  if (saveSettingsButton) {
    saveSettingsButton.addEventListener('click', () => {
      saveConsent(analyticsCheckbox.checked);
    });
  }

  if (openPreferencesButton) {
    openPreferencesButton.addEventListener('click', () => showBanner(true));
  }

  const existingConsent = readConsent();
  if (existingConsent && existingConsent.analytics) {
    loadGoogleAnalytics();
  }
  if (!existingConsent) {
    showBanner(false);
  }
})();
