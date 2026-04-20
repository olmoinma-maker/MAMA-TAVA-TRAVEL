/* ============================================================
   CINEMATIC FOOTER — Mama Tava Travel
   Vanilla JS port of React/GSAP component
   Dependencies: GSAP 3 + ScrollTrigger (loaded via CDN)
   ============================================================ */

(function () {
  'use strict';

  function initCinematicFooter() {
    if (typeof gsap === 'undefined') return;

    // Register ScrollTrigger if available
    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    const wrapper   = document.querySelector('.footer-curtain-wrapper');
    const giantText = document.getElementById('footer-giant-text');
    const heading   = document.getElementById('footer-heading');
    const links     = document.getElementById('footer-links');

    if (!wrapper) return;

    // ── Giant text: parallax reveal on scroll ────────────────
    if (giantText && typeof ScrollTrigger !== 'undefined') {
      gsap.fromTo(
        giantText,
        { y: '12vh', scale: 0.82, opacity: 0 },
        {
          y: '0vh',
          scale: 1,
          opacity: 1,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: wrapper,
            start: 'top 80%',
            end: 'bottom bottom',
            scrub: 1.4,
          },
        }
      );
    }

    // ── Staggered heading + links reveal ─────────────────────
    var contentEls = [heading, links].filter(Boolean);
    if (contentEls.length && typeof ScrollTrigger !== 'undefined') {
      gsap.fromTo(
        contentEls,
        { y: 64, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.18,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: wrapper,
            start: 'top 42%',
            end: 'bottom bottom',
            scrub: 1.2,
          },
        }
      );
    }

    // ── Magnetic button effect ────────────────────────────────
    document.querySelectorAll('.footer-pill.magnetic-btn').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var rect = btn.getBoundingClientRect();
        var dx = e.clientX - (rect.left + rect.width  / 2);
        var dy = e.clientY - (rect.top  + rect.height / 2);

        gsap.to(btn, {
          x: dx * 0.38,
          y: dy * 0.38,
          rotationX: -dy * 0.10,
          rotationY:  dx * 0.10,
          scale: 1.05,
          ease: 'power2.out',
          duration: 0.38,
        });
      });

      btn.addEventListener('mouseleave', function () {
        gsap.to(btn, {
          x: 0, y: 0,
          rotationX: 0, rotationY: 0,
          scale: 1,
          ease: 'elastic.out(1, 0.32)',
          duration: 1.2,
        });
      });
    });

    // ── Back-to-top button ────────────────────────────────────
    var topBtn = document.getElementById('footer-top-btn');
    if (topBtn) {
      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  // Init after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCinematicFooter);
  } else {
    initCinematicFooter();
  }

})();
