/* ============================================================
   TOURS SCROLL — Single fixed canvas + coastal wave transition

   Architecture: one <canvas id="tours-canvas"> fixed to the
   viewport. All 9 tour sections draw to it. Because there is
   only ONE canvas element there is no CSS sticky handoff and
   therefore no cut between tours.

   Wave transition fires at the START of each section (except
   the first): the wave sweeps the previous tour's last frame
   away while the new tour's frames play underneath.
   ============================================================ */

(function () {
  'use strict';

  var TOURS = [
    { key: 'delfines', frames: 121 },
    { key: 'bio',      frames: 215 },
    { key: 'cascada',  frames: 121 },
    { key: 'costa',    frames: 121 },
    { key: 'chacahua', frames: 121 },
    { key: 'pesca',    frames: 121 },
    { key: 'playas',   frames: 121 },
    { key: 'tirolesa', frames: 121 },
    { key: 'tortugas', frames: 256 },
  ];

  /* Crossfade starts at this fraction of each section's scroll */
  var TRANS_START = 0.88;

  /* ── Fixed canvas / global elements ───────────────────────── */
  var canvas   = document.getElementById('tours-canvas');
  var vignette = document.getElementById('tours-vignette');
  var loader   = document.getElementById('tours-loader');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width        = window.innerWidth  * dpr;
    canvas.height       = window.innerHeight * dpr;
    canvas.style.width  = window.innerWidth  + 'px';
    canvas.style.height = window.innerHeight + 'px';
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  /* ── Section states ────────────────────────────────────────── */
  var sections = Array.from(document.querySelectorAll('.tour-scroll'));
  var states   = sections.map(function (section, idx) {
    return {
      section:  section,
      key:      section.dataset.tour,
      total:    parseInt(section.dataset.frames, 10),
      fill:     section.querySelector('.tour-scroll__progress-fill'),
      info:     section.querySelector('.tour-scroll__info'),
      frames:   new Array(parseInt(section.dataset.frames, 10)).fill(null),
      curFrame: 0,
      tgtFrame: 0,
      dirty:    true,
      loading:  false,
      ready:    false,
      progress: 0,
    };
  });

  /* ── Helpers ───────────────────────────────────────────────── */
  function framePath(key, idx) {
    var n = String(idx + 1);
    while (n.length < 3) n = '0' + n;
    return 'img/tours/' + key + '/frame-' + n + '.jpg';
  }

  function getFrame(state, idx) {
    idx = Math.max(0, Math.min(state.total - 1, Math.round(idx)));
    if (state.frames[idx]) return state.frames[idx];
    for (var d = 1; d < state.total; d++) {
      if (idx - d >= 0          && state.frames[idx - d]) return state.frames[idx - d];
      if (idx + d < state.total && state.frames[idx + d]) return state.frames[idx + d];
    }
    return null;
  }

  function coverDraw(img) {
    if (!img) return;
    var iw = img.naturalWidth,  ih = img.naturalHeight;
    var cw = canvas.width,      ch = canvas.height;
    var s  = Math.max(cw / iw, ch / ih);
    ctx.drawImage(img, (cw - iw * s) / 2, (ch - ih * s) / 2, iw * s, ih * s);
  }

  /* ── Crossfade dissolve ────────────────────────────────────── */
  /*
   * imgA — current tour's last frames (fading out)
   * imgB — next tour's first frame   (fading in)
   * t    — 0 → 1  (0 = full A, 1 = full B)
   */
  function drawCrossfade(imgA, imgB, t) {
    /* Ease in/out for a smoother perceived dissolve */
    var eased = t < 0.5
      ? 2 * t * t
      : 1 - Math.pow(-2 * t + 2, 2) / 2;

    ctx.globalAlpha = 1 - eased;
    coverDraw(imgA);
    ctx.globalAlpha = eased;
    coverDraw(imgB);
    ctx.globalAlpha = 1;
  }

  /* ── Active section detection ──────────────────────────────── */
  /* Returns the index of the section whose sticky is currently
     pinned to the top of the viewport.                          */
  function getActiveIdx() {
    var wh  = window.innerHeight;
    var best = -1;
    for (var i = 0; i < sections.length; i++) {
      var r = sections[i].getBoundingClientRect();
      /* section top is at or above viewport top AND
         section bottom is below viewport bottom → sticky is live */
      if (r.top <= 1 && r.bottom > wh - 1) {
        best = i;
        break;
      }
    }
    /* Fallback: last section whose top has passed viewport top */
    if (best === -1) {
      for (var i = sections.length - 1; i >= 0; i--) {
        if (sections[i].getBoundingClientRect().top <= 1) {
          best = i;
          break;
        }
      }
    }
    return best;
  }

  /* ── Main draw ─────────────────────────────────────────────── */
  var activeIdx = -1;

  function drawCanvas() {
    var idx = getActiveIdx();
    if (idx === -1) return;
    activeIdx = idx;

    var state = states[idx];
    /* Return WITHOUT clearing — keeps last drawn frame visible instead of blank */
    if (!state.ready) return;

    var prog     = state.progress;
    var frameIdx = Math.max(0, Math.min(state.total - 1, Math.round(state.curFrame)));
    var curImg   = getFrame(state, frameIdx);
    /* Same: don't clear if no frame available yet */
    if (!curImg) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    /* Crossfade at the END of each section (except the last).
       t goes 0→1 during the last (1-TRANS_START) fraction of scroll. */
    if (idx < states.length - 1 && prog > TRANS_START) {
      var next    = states[idx + 1];
      var t       = (prog - TRANS_START) / (1 - TRANS_START);
      var nextImg = next.ready ? getFrame(next, 0) : null;
      if (nextImg) {
        drawCrossfade(curImg, nextImg, t);
        return;
      }
    }

    coverDraw(curImg);
  }

  /* ── Lazy load ─────────────────────────────────────────────── */
  var firstReadyFired = false;

  function loadFrames(state) {
    if (state.loading) return;
    state.loading = true;

    for (var i = 0; i < state.total; i++) {
      (function (idx) {
        var img    = new Image();
        img.onload = function () {
          state.frames[idx] = img;
          if (idx === 0 && !state.ready) {
            state.ready = true;
            if (!firstReadyFired) {
              firstReadyFired = true;
              /* Draw frame 0 onto the canvas BEFORE the fade-in starts,
                 so the transition reveals the image — not a black canvas. */
              ctx.clearRect(0, 0, canvas.width, canvas.height);
              coverDraw(img);
              state.curFrame = 0;
              canvas.classList.add('active');
              if (vignette) vignette.classList.add('active');
              if (loader)   {
                loader.classList.add('hidden');
                setTimeout(function () { loader.style.display = 'none'; }, 700);
              }
            }
          }
        };
        img.src = framePath(state.key, idx);
      })(i);
    }
  }

  /* ── Scroll handler ────────────────────────────────────────── */
  var anyVisible = false;

  function onScroll() {
    var wh = window.innerHeight;
    anyVisible = false;

    states.forEach(function (state, idx) {
      var r        = state.section.getBoundingClientRect();
      var totalH   = state.section.offsetHeight - wh;
      var progress = Math.max(0, Math.min(1, -r.top / totalH));

      state.progress = progress;

      var inView = r.top < wh && r.bottom > 0;
      if (inView) anyVisible = true;

      /* Lazy load */
      if (!state.loading && r.top < wh * 2) loadFrames(state);
      var next = states[idx + 1];
      if (next && !next.loading && progress > 0.5) loadFrames(next);

      if (!state.ready) return;

      /* Frame target */
      var tgt = Math.round(progress * (state.total - 1));
      if (tgt !== state.tgtFrame) { state.tgtFrame = tgt; state.dirty = true; }

      /* Progress bar */
      if (state.fill) state.fill.style.width = (progress * 100).toFixed(1) + '%';

      /* Info overlay fades after 28% */
      if (state.info) state.info.classList.toggle('fade-out', progress > 0.28);
    });

    /* Show / hide fixed canvas when in tour area */
    if (anyVisible) {
      canvas.style.visibility = 'visible';
      if (vignette) vignette.style.visibility = 'visible';
    } else {
      canvas.style.visibility = 'hidden';
      if (vignette) vignette.style.visibility = 'hidden';
    }
  }

  /* ── RAF loop ──────────────────────────────────────────────── */
  function tick() {
    requestAnimationFrame(tick);

    var changed = false;
    states.forEach(function (state) {
      if (!state.ready) return;
      var diff = state.tgtFrame - state.curFrame;
      if (Math.abs(diff) > 0.01) {
        state.curFrame += diff * 0.12;
        changed = true;
      } else if (state.dirty) {
        changed = true;
      }
      state.dirty = false;
    });

    /* Redraw during crossfade transition zone */
    var idx = getActiveIdx();
    if (idx >= 0 && states[idx] && states[idx].progress > TRANS_START) {
      changed = true;
    }

    if (changed && anyVisible) drawCanvas();
  }

  /* ── Catalog video hover ───────────────────────────────────── */
  function initCatalog() {
    var cards = document.querySelectorAll('.tc');
    cards.forEach(function (card) {
      var video = card.querySelector('.tc__video');
      if (!video) return;
      card.addEventListener('mouseenter', function () {
        video.currentTime = 0;
        video.play().catch(function () {});
        video.classList.add('playing');
      });
      card.addEventListener('mouseleave', function () {
        video.pause();
        video.classList.remove('playing');
      });
    });
  }

  /* ── Boot ──────────────────────────────────────────────────── */
  function init() {
    initCatalog();
    loadFrames(states[0]);
    if (states[1]) loadFrames(states[1]);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
