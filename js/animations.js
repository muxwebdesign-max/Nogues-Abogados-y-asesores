/**
 * animations.js — GSAP ScrollTrigger animations
 *
 * Drives:
 *  - Hero headline split word reveal (CSS animation trigger)
 *  - Scroll-triggered fade-up on .fade-up elements
 *  - Scroll-triggered fade-right on .fade-right elements
 *  - Staggered services bento cards
 *  - Magnetic nav link effect (desktop)
 */

(function () {
  'use strict';

  if (typeof gsap === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  /* ── Smooth scroll offset for sticky header ── */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      const target   = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const offset = 80; // header height
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ── Intersection Observer for fade animations ── */
  // (Fallback in case GSAP ScrollTrigger doesn't cover everything)
  const observerOptions = {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px',
  };

  const fadeObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Stagger multiple elements in the same parent
  function observeWithDelay(elements) {
    elements.forEach(function (el, i) {
      el.style.transitionDelay = (i * 0.12) + 's';
      fadeObserver.observe(el);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {

    /* ── Fade-up elements ── */
    observeWithDelay(Array.from(document.querySelectorAll('.fade-up')));

    /* ── Fade-right elements ── */
    document.querySelectorAll('.fade-right').forEach(function (el, i) {
      el.style.transitionDelay = (i * 0.1) + 's';
      fadeObserver.observe(el);
    });

    /* ── GSAP: Hero headline word split ── */
    const headline = document.querySelector('.hero-headline');
    if (headline) {
      // Split text into words
      const raw = headline.innerHTML;
      const lines = raw.split('<br>');
      headline.innerHTML = lines.map(function (line) {
        return line.trim().split(' ').map(function (word, wi) {
          const delay = (wi * 0.08 + 0.2).toFixed(2);
          return `<span class="word"><span style="animation-delay:${delay}s">${word}</span></span>`;
        }).join(' ');
      }).join('<br>');
    }

    /* ── GSAP: ScrollTrigger — Bento cards stagger ── */
    const bentoCards = document.querySelectorAll('.bento-card');
    if (bentoCards.length > 0) {
      // Remove the delay set by observer since GSAP handles these
      bentoCards.forEach(function (card) {
        card.style.transitionDelay = '';
      });

      gsap.fromTo(
        bentoCards,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          ease: 'power3.out',
          stagger: 0.1,
          scrollTrigger: {
            trigger: '#servicios',
            start: 'top 75%',
            end: 'bottom 20%',
            once: true,
          },
        }
      );
    }

    /* ── GSAP: Section titles reveal ── */
    gsap.utils.toArray('.section-title').forEach(function (title) {
      gsap.fromTo(
        title,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: title,
            start: 'top 85%',
            once: true,
          },
        }
      );
    });

    /* ── GSAP: About section parallax ── */
    const aboutFacade = document.querySelector('.about-facade');
    if (aboutFacade) {
      gsap.fromTo(
        aboutFacade,
        { scale: 1.1 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: aboutFacade,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.5,
          },
        }
      );
    }

    /* ── Magnetic nav links (desktop) ── */
    if (window.innerWidth > 768) {
      document.querySelectorAll('.magnetic-link').forEach(function (link) {
        link.addEventListener('mousemove', function (e) {
          const rect   = link.getBoundingClientRect();
          const cx     = rect.left + rect.width  / 2;
          const cy     = rect.top  + rect.height / 2;
          const dx     = (e.clientX - cx) * 0.35;
          const dy     = (e.clientY - cy) * 0.35;
          gsap.to(link, { x: dx, y: dy, duration: 0.35, ease: 'power2.out' });
        });
        link.addEventListener('mouseleave', function () {
          gsap.to(link, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.6)' });
        });
      });
    }

    /* ── Ring progress animation ── */
    const ringProgress = document.getElementById('ringProgress');
    if (ringProgress) {
      const fullDash = 264;
      const score    = 4.8 / 5;
      const offset   = fullDash * (1 - score);
      ringProgress.style.strokeDashoffset = fullDash; // start hidden

      ScrollTrigger.create({
        trigger: '.bento-card--stats',
        start: 'top 80%',
        once: true,
        onEnter: function () {
          gsap.to(ringProgress, {
            strokeDashoffset: offset,
            duration: 1.5,
            ease: 'power2.out',
          });
        },
      });
    }

    /* ── Review Cards 3D Tilt ── */
    const reviewCards = document.querySelectorAll('.review-card');
    reviewCards.forEach(card => {
      const inner = card.querySelector('.review-card-inner');
      
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = ((y - centerY) / centerY) * -10;
        const rotateY = ((x - centerX) / centerX) * 10;
        
        inner.style.transition = 'none';
        inner.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });
      
      card.addEventListener('mouseleave', () => {
        inner.style.transition = 'transform 0.5s ease-out';
        inner.style.transform = `rotateX(0deg) rotateY(0deg)`;
      });
    });

    /* ── Reviews Stars Sequential Lighting ── */
    const starContainers = document.querySelectorAll('.animate-stars');
    starContainers.forEach(container => {
      const stars = container.querySelectorAll('.star-icon');
      ScrollTrigger.create({
        trigger: container,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          stars.forEach((star, index) => {
            setTimeout(() => {
              star.classList.add('lit');
            }, 150 * index);
          });
        }
      });
    });

  }); // end DOMContentLoaded

})();
