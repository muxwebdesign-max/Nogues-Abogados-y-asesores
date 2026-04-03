(function () {
  'use strict';

  // State
  const COOKIE_NAME = 'nogues_cookie_consent';
  let hasConsent = false;

  // Wait for DOM
  document.addEventListener('DOMContentLoaded', () => {
    checkConsent();
    if (window.location.hash === '#cookie-settings') {
      openCookieModal();
    }
  });

  function checkConsent() {
    const consentRecord = localStorage.getItem(COOKIE_NAME);
    if (!consentRecord) {
      showBanner();
    } else {
      hasConsent = true;
      applyCookies(JSON.parse(consentRecord));
    }
  }

  function showBanner() {
    // Inject banner HTML precisely before body end
    if (document.getElementById('cookieBanner')) return;

    const bannerHtml = `
      <div id="cookieBanner" class="cookie-banner" role="dialog" aria-labelledby="cookieTitle">
        <div class="cookie-content">
          <h3 id="cookieTitle" class="cookie-title">Su privacidad es importante</h3>
          <p class="cookie-desc">Utilizamos cookies propias y de terceros para fines analíticos y para mostrarle publicidad orientada en base a un perfil elaborado a partir de sus hábitos de navegación. Puede <button type="button" class="legal-doc-link" style="background:transparent;border:none;padding:0;cursor:pointer;font-family:inherit;font-size:inherit;" onclick="window.acceptAllCookies()">aceptar todas las cookies</button> o configurarlas o rechazar su uso mediante el botón de configuración.</p>
        </div>
        <div class="cookie-actions">
          <button type="button" onclick="window.openCookieModal()" class="cookie-btn cookie-btn--outline">Configurar</button>
          <button type="button" onclick="window.acceptAllCookies()" class="cookie-btn cookie-btn--primary">Aceptar Todo</button>
        </div>
      </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', bannerHtml);
    
    // Trigger animation frame show
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById('cookieBanner').classList.add('visible');
      });
    });
  }

  function hideBanner() {
    const banner = document.getElementById('cookieBanner');
    if (banner) {
      banner.classList.remove('visible');
      setTimeout(() => banner.remove(), 600);
    }
  }

  window.openCookieModal = function() {
    if (!document.getElementById('cookieModalOverlay')) {
      const modalHtml = `
        <div id="cookieModalOverlay" class="cookie-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
          <div class="cookie-modal">
            <div class="cookie-modal-header">
              <h3 id="modalTitle">Configuración de Cookies</h3>
              <button class="cookie-modal-close" onclick="window.closeCookieModal()" aria-label="Cerrar modal">
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
            <div class="cookie-modal-body">
              <div class="cookie-category">
                <div class="cookie-cat-info">
                  <h4>Cookies Técnicas Obligatorias</h4>
                  <p>Necesarias para que la web funcione correctamente (navegación, seguridad). No pueden desactivarse en nuestro sistema.</p>
                </div>
                <div class="cookie-cat-status">Obligatorias</div>
              </div>
              
              <div class="cookie-category">
                <div class="cookie-cat-info">
                  <h4>Cookies Analíticas</h4>
                  <p>Nos ayudan a entender cómo interactúan los visitantes con la página web, reuniendo y proporcionando información de forma anónima.</p>
                </div>
                <label class="cookie-switch">
                  <input type="checkbox" id="cookieAnalytics" checked>
                  <span class="cookie-slider"></span>
                </label>
              </div>

              <div class="cookie-category">
                <div class="cookie-cat-info">
                  <h4>Cookies de Marketing</h4>
                  <p>Se utilizan para rastrear a los visitantes en las páginas web y poder mostrarles anuncios relevantes.</p>
                </div>
                <label class="cookie-switch">
                  <input type="checkbox" id="cookieMarketing" checked>
                  <span class="cookie-slider"></span>
                </label>
              </div>
            </div>
            <div class="cookie-modal-footer">
              <button type="button" onclick="window.saveCookiePreferences()" class="cookie-btn cookie-btn--outline">Guardar Preferencias</button>
              <button type="button" onclick="window.acceptAllCookies()" class="cookie-btn cookie-btn--primary">Aceptar Todo</button>
            </div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', modalHtml);
    }
    
    // Prevent body scroll
    document.body.style.overflow = 'hidden';

    // Current state set
    const saved = localStorage.getItem(COOKIE_NAME);
    if (saved) {
      const prefs = JSON.parse(saved);
      document.getElementById('cookieAnalytics').checked = prefs.analytics !== false;
      document.getElementById('cookieMarketing').checked = prefs.marketing !== false;
    }
    
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById('cookieModalOverlay').classList.add('visible');
      });
    });
  };

  window.closeCookieModal = function() {
    const overlay = document.getElementById('cookieModalOverlay');
    if (overlay) {
      overlay.classList.remove('visible');
      document.body.style.overflow = '';
      if (!hasConsent) showBanner(); // If they closed without saving and initial load
    }
  };

  window.acceptAllCookies = function() {
    saveConsent({ analytics: true, marketing: true });
  };

  window.saveCookiePreferences = function() {
    const analytics = document.getElementById('cookieAnalytics').checked;
    const marketing = document.getElementById('cookieMarketing').checked;
    saveConsent({ analytics, marketing });
  };

  function saveConsent(prefs) {
    localStorage.setItem(COOKIE_NAME, JSON.stringify({ ...prefs, timestamp: new Date().toISOString() }));
    hasConsent = true;
    hideBanner();
    const overlay = document.getElementById('cookieModalOverlay');
    if (overlay) {
      overlay.classList.remove('visible');
      document.body.style.overflow = '';
    }
    applyCookies(prefs);
  }

  function applyCookies(prefs) {
    // Inject analytics and marketing scripts based on prefs here
    console.log('Cookies Guardadas:', prefs);
  }

})();
