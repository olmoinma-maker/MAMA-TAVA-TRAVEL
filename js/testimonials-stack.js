/* ============================================================
   ANIMATED CARDS STACK — Testimonials
   Uses GSAP pin (not CSS sticky) so overflow-x:hidden on body
   does NOT break the effect.
   ============================================================ */

(function () {
  'use strict';

  function initTestimonialsStack() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    var container = document.querySelector('.tstack-scroll-container');
    var pinEl     = document.querySelector('.tstack-sticky');
    var cards     = Array.from(document.querySelectorAll('.tstack-card'));
    var dots      = Array.from(document.querySelectorAll('.tstack-dot'));
    var hint      = document.querySelector('.tstack-hint');

    if (!container || !pinEl || !cards.length) return;

    var n = cards.length;

    /* ── Scroll container height ────────────────────────────── */
    /* Each card gets 100vh of scroll travel.                    */
    /* Container = n * 100vh (GSAP pin handles the viewport).   */
    container.style.height = (n * 100) + 'vh';

    /* ── Initial card stack setup ───────────────────────────── */
    /* Card 0 = front (highest z-index, flies away first).      */
    /* Cards stack top-to-bottom: card 0 visible on top,        */
    /* cards 1-3 peeking below with increasing offset.          */
    cards.forEach(function (card, i) {
      card.style.top    = (i * 11) + 'px';
      card.style.zIndex = (n - i) * 10;
    });

    /* Set all cards to their resting transforms at p=0 */
    cards.forEach(function (card, i) {
      applyTransform(card, i, n, 0);
    });

    /* ── GSAP ScrollTrigger with pin ────────────────────────── */
    /* pin: pinEl makes GSAP position:fixed the sticky div      */
    /* while scrolling through the container — works in Safari, */
    /* Firefox, Chrome regardless of overflow-x:hidden on body. */
    ScrollTrigger.create({
      trigger:      container,
      start:        'top top',
      end:          'bottom bottom',
      pin:          pinEl,
      pinSpacing:   false,   /* container height already set */
      scrub:        1.4,
      anticipatePin: 1,
      onUpdate: function (self) {
        var p = self.progress;   /* 0 → 1 */

        cards.forEach(function (card, i) {
          applyTransform(card, i, n, p);
        });

        /* Dots */
        var active = Math.min(n - 1, Math.floor(p * n));
        dots.forEach(function (dot, j) {
          dot.classList.toggle('active', j === active);
        });

        /* Hide scroll hint after first scroll */
        if (hint && p > 0.04) {
          hint.style.opacity = '0';
        }
      }
    });
  }

  /* ── Card transform math ────────────────────────────────── */
  function applyTransform(card, i, n, p) {
    /*
     * Each card i has a scroll window: [i/n … (i+1)/n]
     *
     * BEFORE its window: card rests in stack, slightly tilted.
     * IN its window:     card flies UP (translateY → -165%)
     *                    and straightens (rotate → 0).
     * AFTER its window:  card is gone above.
     *
     * "Prepare" phase: while the PREVIOUS card flies away,
     * this card smoothly straightens so it's upright when it
     * becomes the front card.
     */
    var segSize  = 1 / n;
    var winStart = i * segSize;
    var winEnd   = (i + 1) * segSize;

    /* Resting tilt: front card (i=0) = 0°, back cards tilt more */
    var restTilt  = i * 1.6;       /* deg — positive = clockwise */
    /* Resting scale: back cards slightly smaller */
    var restScale = 1 - i * 0.018;

    var y     = 0;
    var rot   = restTilt;
    var scale = restScale;

    if (p >= winEnd) {
      /* ── Gone ── */
      y     = -165;
      rot   = 0;
      scale = 1;

    } else if (p >= winStart) {
      /* ── Flying away ── */
      var lp = (p - winStart) / segSize;  /* 0 → 1 */
      /* ease-in-out cubic */
      var ep = lp < 0.5
        ? 4 * lp * lp * lp
        : 1 - Math.pow(-2 * lp + 2, 3) / 2;

      y     = ep * -165;
      rot   = restTilt * (1 - lp);
      scale = restScale + (1 - restScale) * lp;

    } else if (i > 0 && p >= winStart - segSize) {
      /* ── Prepare: previous card is flying, this one straightens ── */
      var pp = (p - (winStart - segSize)) / segSize;  /* 0 → 1 */
      rot   = restTilt * (1 - pp);
      scale = restScale + (1 - restScale) * pp * 0.4;
    }

    card.style.transform =
      'translateY(' + y + '%) rotate(' + rot + 'deg) scale(' + scale + ')';
  }

  /* ── Boot ───────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTestimonialsStack);
  } else {
    initTestimonialsStack();
  }

})();
