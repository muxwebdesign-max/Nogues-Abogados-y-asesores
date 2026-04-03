/**
 * main.js — Application bootstrap
 *
 * Handles:
 *  - Header scroll state (glassmorphism)
 *  - Mobile menu toggle with GSAP stagger
 *  - Contact form interaction + mailto fallback
 *  - Footer year
 *  - Lenis smooth scroll (loaded from CDN fallback via requestAnimationFrame)
 */

(function () {
  'use strict';

  /* ── Footer year ── */
  const yearEl = document.getElementById('footerYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── Header scroll state ── */
  const header = document.getElementById('header');
  let lastScroll = 0;

  window.addEventListener('scroll', function () {
    const currentScroll = window.scrollY;

    if (currentScroll > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
  }, { passive: true });

  /* ── Mobile menu ── */
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      const isOpen = mobileMenu.classList.toggle('open');
      menuToggle.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', isOpen.toString());

      // Prevent body scroll when menu is open
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu on link click
    mobileMenu.querySelectorAll('.mobile-nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileMenu.classList.remove('open');
        menuToggle.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        mobileMenu.classList.remove('open');
        menuToggle.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        menuToggle.focus();
      }
    });
  }

  /* ── Contact form ── */
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // Basic validation
      const nombre   = document.getElementById('nombre')?.value.trim();
      const email    = document.getElementById('email')?.value.trim();
      const consulta = document.getElementById('consulta')?.value;
      const mensaje  = document.getElementById('mensaje')?.value.trim();

      if (!nombre || !email || !consulta) {
        showFormMessage('Por favor, rellene todos los campos obligatorios.', 'error');
        return;
      }

      if (!isValidEmail(email)) {
        showFormMessage('Por favor, introduzca una dirección de email válida.', 'error');
        return;
      }

      // Build mailto link as fallback (no backend required)
      const subject = encodeURIComponent('Consulta desde web — ' + (consulta || 'General'));
      const body    = encodeURIComponent(
        `Nombre: ${nombre}\nEmail: ${email}\nTeléfono: ${document.getElementById('telefono')?.value || 'No indicado'}\nÁrea: ${consulta}\n\nMensaje:\n${mensaje}`
      );

      // Visual feedback
      if (submitBtn) {
        const btnText = submitBtn.querySelector('.btn-text');
        if (btnText) {
          btnText.textContent = 'Enviando...';
          submitBtn.disabled = true;
        }
      }

      // Simulate send (open mail client)
      setTimeout(function () {
        window.location.href = `mailto:info@noguesasesores.com?subject=${subject}&body=${body}`;

        showFormMessage('¡Consulta enviada! Le contactaremos en la mayor brevedad posible.', 'success');

        form.reset();
        if (submitBtn) {
          const btnText = submitBtn.querySelector('.btn-text');
          if (btnText) btnText.textContent = 'Enviar Consulta';
          submitBtn.disabled = false;
        }
      }, 600);
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function showFormMessage(message, type) {
    // Remove existing message
    const existing = document.getElementById('formMessage');
    if (existing) existing.remove();

    const el = document.createElement('div');
    el.id = 'formMessage';
    el.setAttribute('role', 'alert');
    el.setAttribute('aria-live', 'polite');
    el.style.cssText = `
      padding: 14px 18px;
      border-radius: 8px;
      font-size: 0.88rem;
      line-height: 1.5;
      margin-top: 4px;
      border: 1px solid transparent;
      background: ${type === 'success' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)'};
      border-color: ${type === 'success' ? 'rgba(34,197,94,0.25)' : 'rgba(239,68,68,0.25)'};
      color: ${type === 'success' ? '#86efac' : '#fca5a5'};
    `;
    el.textContent = message;

    form.appendChild(el);

    // Auto-remove after 6s
    setTimeout(function () { if (el.parentNode) el.remove(); }, 6000);
  }

  /* ── Lenis smooth scroll (CDN fallback) ── */
  // If @studio-freight/lenis is available via CDN, init here
  // The library can be loaded: https://cdn.jsdelivr.net/npm/@studio-freight/lenis@1.0.34/dist/lenis.min.js
  // For now we use native CSS scroll-behavior as fallback (already set in html)
  if (typeof Lenis !== 'undefined') {
    const lenis = new Lenis({
      duration: 1.2,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Sync with GSAP ScrollTrigger if available
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
  }

  /* ── Cursor custom glow on dark background ── */
  const glow = document.createElement('div');
  glow.id = 'cursorGlow';
  glow.style.cssText = `
    position: fixed;
    width: 350px;
    height: 350px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(26,112,88,0.08) 0%, transparent 70%);
    pointer-events: none;
    transform: translate(-50%, -50%);
    z-index: 9999;
    transition: opacity 0.3s ease;
    top: 0; left: 0;
  `;
  document.body.appendChild(glow);

  let mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
  }, { passive: true });

  (function animateGlow() {
    glow.style.left = mouseX + 'px';
    glow.style.top  = mouseY + 'px';
    requestAnimationFrame(animateGlow);
  })();

  // Hide glow when mouse leaves window
  document.addEventListener('mouseleave', function () { glow.style.opacity = '0'; });
  document.addEventListener('mouseenter', function () { glow.style.opacity = '1'; });

})();
