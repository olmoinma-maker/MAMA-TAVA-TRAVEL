/* ============================================================
   NAV MARQUEE — Marquee hover menu with GSAP
   Mama Tava Travel
   ============================================================ */

(function () {
  'use strict';

  /* ── Elements ─────────────────────────────────────────────── */
  var header   = document.getElementById('mh-header');
  var trigger  = document.getElementById('mh-trigger');
  var nav      = document.getElementById('mh-nav');
  var items    = Array.from(nav ? nav.querySelectorAll('.mh-item') : []);
  var navLogo  = nav && nav.querySelector('.mh-nav-logo');
  var navFoot  = nav && nav.querySelector('.mh-nav-footer');

  if (!header || !trigger || !nav) return;

  var isOpen     = false;
  var openTl     = null;


  /* ── Open / close nav ─────────────────────────────────────── */
  function openNav() {
    if (isOpen) return;
    isOpen = true;
    trigger.classList.add('open');
    nav.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    if (openTl) openTl.kill();
    openTl = gsap.timeline();

    /* Overlay bg flash-in */
    openTl
      .set(nav, { visibility: 'visible' })
      .fromTo(nav, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' })

      /* Logo + close button */
      .to([navLogo], { opacity: 1, duration: 0.3, ease: 'power2.out' }, 0.15)

      /* Stagger menu items */
      .to(items, {
        opacity: 1,
        y: 0,
        duration: 0.45,
        stagger: 0.055,
        ease: 'power3.out',
      }, 0.1)

      /* Footer */
      .to(navFoot, { opacity: 1, duration: 0.3, ease: 'power2.out' }, 0.4);
  }

  function closeNav() {
    if (!isOpen) return;
    isOpen = false;
    trigger.classList.remove('open');

    /* Kill active marquee timelines on all items */
    items.forEach(function (item) {
      var state = item._mhState;
      if (state) {
        if (state.hoverTl)  state.hoverTl.kill();
        if (state.marqAnim) state.marqAnim.kill();
        gsap.set(item.querySelector('.mh-marquee'), { y: '-101%' });
      }
    });

    if (openTl) openTl.kill();
    openTl = gsap.timeline({
      onComplete: function () {
        nav.classList.remove('is-open');
        document.body.style.overflow = '';
        /* Reset item positions for next open */
        gsap.set(items, { opacity: 0, y: 24 });
        gsap.set([navLogo], { opacity: 0 });
        gsap.set(navFoot, { opacity: 0 });
      }
    });

    openTl
      .to(items, {
        opacity: 0,
        y: -16,
        duration: 0.3,
        stagger: 0.04,
        ease: 'power2.in',
      })
      .to(nav, { opacity: 0, duration: 0.25, ease: 'power2.in' }, 0.15);
  }

  trigger.addEventListener('click', function () {
    isOpen ? closeNav() : openNav();
  });

  /* Close on Escape */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) closeNav();
  });

  /* ── Per-item marquee hover ─────────────────────────────────── */
  items.forEach(function (item) {
    var marquee    = item.querySelector('.mh-marquee');
    var track      = item.querySelector('.mh-marquee-track');

    /* Per-item state object */
    var state = {
      hoverTl:  null,
      marqAnim: null,
      entering: false,
    };
    item._mhState = state;

    /* Clamp Y percent based on entry edge */
    function getEdgeY(e) {
      var rect = item.getBoundingClientRect();
      var relY = e.clientY - rect.top;
      return relY < rect.height / 2 ? '-101%' : '101%';
    }

    item.addEventListener('mouseenter', function (e) {
      state.entering = true;

      /* Set marquee start position (above or below) */
      var startY = getEdgeY(e);
      gsap.set(marquee, { y: startY });

      /* Kill any exit tween */
      if (state.hoverTl) state.hoverTl.kill();

      state.hoverTl = gsap.timeline();
      state.hoverTl.to(marquee, {
        y: '0%',
        duration: 0.5,
        ease: 'power3.out',
      });

      /* Start / restart infinite horizontal scroll */
      if (state.marqAnim) state.marqAnim.kill();
      state.marqAnim = gsap.fromTo(track,
        { x: '0%' },
        { x: '-50%', duration: 12, ease: 'none', repeat: -1 }
      );
    });

    item.addEventListener('mouseleave', function (e) {
      state.entering = false;

      var endY = getEdgeY(e);

      if (state.hoverTl) state.hoverTl.kill();

      state.hoverTl = gsap.timeline({
        onComplete: function () {
          if (state.marqAnim) { state.marqAnim.kill(); state.marqAnim = null; }
        }
      });
      state.hoverTl.to(marquee, {
        y: endY,
        duration: 0.4,
        ease: 'power3.in',
      });
    });
  });

})();
