/* ============================================================
   GENTLY WORK — Experiencias Destacadas
   Vanilla JS port of scroll-trigger-gsap-gently (Webflow)
   Requires GSAP 3 + ScrollTrigger
   ============================================================ */

(function () {
  'use strict';

  function initGentlyWork() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    var workSection = document.querySelector('[data-wk="section"]');
    var workItems   = document.querySelectorAll('[data-wk="item"]');

    if (!workSection || !workItems.length) return;

    /* ── Ghost container — scroll height ────────────────────── */
    /* Each ghost item = 300vh, one per work item.               */
    var ghostContainer = document.createElement('div');
    ghostContainer.className = 'wk-ghost-container';
    workSection.appendChild(ghostContainer);

    var ghostItems = Array.from(workItems).map(function () {
      var g = document.createElement('div');
      g.style.width  = '100%';
      g.style.height = '300vh';
      ghostContainer.appendChild(g);
      return g;
    });

    /* ── Initial state — all items fixed, hidden off-screen ─── */
    gsap.set(workItems, {
      position: 'fixed',
      top:      0,
      left:     0,
      width:    '100vw',
      height:   '100vh',
      zIndex:   -1,                      /* behind everything initially */
      clipPath: 'inset(0 0% 0 100%)',    /* hidden: clipped from right  */
    });

    /* ── Z-index: show items only while section is in view ──── */
    ScrollTrigger.create({
      trigger: ghostContainer,
      start:   'top bottom',
      end:     'bottom top',
      onEnter:      function () { gsap.set(workItems, { zIndex: 100 }); },
      onLeave:      function () { gsap.set(workItems, { zIndex: -1  }); },
      onEnterBack:  function () { gsap.set(workItems, { zIndex: 100 }); },
      onLeaveBack:  function () { gsap.set(workItems, { zIndex: -1  }); },
    });

    /* ── Base scroll trigger (reveal phase: first 200vh) ──────── */
    function baseTrigger(ghostItem) {
      return {
        trigger: ghostItem,
        scrub:   true,
        start:   'top bottom',
        end:     '+200vh top',
      };
    }

    /* ── Per-item animations ─────────────────────────────────── */
    Array.from(workItems).forEach(function (el, idx) {
      var lines      = el.querySelectorAll('[data-wk="line"]');
      var bg         = el.querySelector('[data-wk="item-bg"]');
      var container  = el.querySelector('[data-wk="item-container"]');
      var overlay    = el.querySelectorAll('[data-wk="item-overlay"]');
      var images     = gsap.utils.toArray(el.querySelectorAll('[data-wk="item-image"]'));
      var isLast     = idx === workItems.length - 1;

      /* Initial transforms */
      gsap.set(bg,        { scale: 1.2 });
      gsap.set(container, { xPercent: 40 });

      /* ── Reveal from right ─────────────────────────────────── */
      gsap.to(el,        { clipPath: 'inset(0 0 0 0%)',          scrollTrigger: baseTrigger(ghostItems[idx]) });
      gsap.to(container, { xPercent: 0,                          scrollTrigger: baseTrigger(ghostItems[idx]) });
      gsap.to(bg,        { scale: 1,                             scrollTrigger: baseTrigger(ghostItems[idx]) });

      /* ── Title lines fly in ────────────────────────────────── */
      [0, 1].forEach(function (i) {
        if (!lines[i]) return;
        gsap.set(lines[i], { zIndex: 2, opacity: 0.9 });
        gsap.from(lines[i], {
          opacity:  i === 0 ? 0.95 : 0.5,
          yPercent: i === 0 ? 125  : -125,
          ease:     'power2.inOut',
          duration: 1.25,
          scrollTrigger: {
            trigger:       ghostItems[idx],
            scrub:         true,
            start:         '-25% top',
            end:           '15% top',
            toggleActions: 'play reverse restart reverse',
          },
        });
      });

      /* ── Floating photos scatter → centre ─────────────────── */
      images.forEach(function (img, imgIdx) {
        gsap.set(img, imageInitial(idx, imgIdx));
        gsap.to(img, Object.assign({}, imageFinal(idx, imgIdx), {
          scrollTrigger: {
            trigger: ghostItems[idx],
            scrub:   true,
            start:   '5% top',
            end:     '50% top',
          },
        }));
      });

      /* ── Background darkens + blurs on exit ───────────────── */
      gsap.to(bg, {
        filter: 'brightness(0.6) blur(2px)',
        scrollTrigger: {
          trigger: ghostItems[idx],
          scrub:   true,
          start:   '20% top',
          end:     '55% top',
        },
      });

      /* ── Item exits: all slide left, last also fades out fully ── */
      gsap.to(el, {
        xPercent: -100,
        opacity:  isLast ? 0 : 1,
        scrollTrigger: {
          trigger: ghostItems[idx],
          scrub:   true,
          start:   '75% top',
          end:     '100% top',
        },
      });

      /* ── Black overlay on exit ─────────────────────────────── */
      gsap.to(overlay, {
        opacity: isLast ? 1 : 0.85,
        scrollTrigger: {
          trigger: ghostItems[idx],
          scrub:   true,
          start:   '75% top',
          end:     '100% top',
        },
      });
    });
  }

  /* ── Photo card initial positions (scattered off-screen) ─── */
  function imageInitial(itemIdx, imgIdx) {
    var configs = [
      { scale: 0.8, y: itemIdx % 2 === 0 ? '175vh'  : '-120vh', rotateZ: itemIdx % 2 === 0 ? '-5deg' : '5deg',  zIndex: itemIdx % 2 === 0 ? 3 : 1 },
      { scale: 0.8, y: itemIdx % 2 === 0 ? '-225vh' : '300vh',  rotateZ: itemIdx % 2 === 0 ? '5deg'  : '-5deg', zIndex: itemIdx % 2 === 0 ? 1 : 3 },
      { scale: 0.8, y: itemIdx % 2 === 0 ? '300vh'  : '-120vh', rotateZ: itemIdx % 2 === 0 ? '5deg'  : '5deg',  zIndex: 3 },
      { scale: 0.8, y: itemIdx % 2 === 0 ? '-100vh' : '175vh',  rotateZ: itemIdx % 2 === 0 ? '-5deg' : '-5deg', zIndex: 1 },
    ];
    return configs[imgIdx] || configs[0];
  }

  /* ── Photo card final positions (clustered at centre) ──────── */
  function imageFinal(itemIdx, imgIdx) {
    return {
      scale:   1,
      y:       itemIdx % 2 === 0
                 ? (imgIdx % 2 === 0 ? '2vh'  : '-2vh')
                 : (imgIdx % 2 === 0 ? '-2vh' : '2vh'),
      rotateZ: itemIdx % 2 === 0
                 ? (imgIdx % 2 === 0 ? '2.5deg'  : '-2.5deg')
                 : (imgIdx % 2 === 0 ? '-2.5deg' : '2.5deg'),
    };
  }

  /* ── Boot ───────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGentlyWork);
  } else {
    initGentlyWork();
  }

})();
