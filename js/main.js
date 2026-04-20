/* ============================================================
   MAMA TAVA TRAVEL — Main JavaScript
   Navigation · Scroll · Interactions · Animations
   ============================================================ */

'use strict';

/* ============================================================
   NAVIGATION
   ============================================================ */
const nav       = document.querySelector('.nav');
const navToggle = document.querySelector('.nav__toggle');
const navMobile = document.querySelector('.nav__mobile');

// Scroll state
let lastScroll = 0;
window.addEventListener('scroll', () => {
  const current = window.scrollY;

  if (current > 50) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }

  // Active nav link based on section
  updateActiveNavLink();

  lastScroll = current;
}, { passive: true });

// Mobile menu
if (navToggle && navMobile) {
  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.classList.toggle('open');
    navMobile.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  navMobile.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('open');
      navMobile.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// Mark active page nav link
function updateActiveNavLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}
updateActiveNavLink();

/* ============================================================
   SCROLL REVEAL — IntersectionObserver
   ============================================================ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
});

document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale')
  .forEach(el => revealObserver.observe(el));

/* ============================================================
   STAGGERED CHILDREN REVEAL
   ============================================================ */
document.querySelectorAll('[data-stagger]').forEach(container => {
  const children = container.querySelectorAll(':scope > *');
  children.forEach((child, i) => {
    child.classList.add('reveal');
    child.style.transitionDelay = `${i * 0.09}s`;
    revealObserver.observe(child);
  });
});

/* ============================================================
   SMOOTH SCROLL FOR ANCHOR LINKS
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = parseInt(getComputedStyle(document.documentElement)
      .getPropertyValue('--nav-h')) + 16;
    window.scrollTo({
      top: target.offsetTop - offset,
      behavior: 'smooth'
    });
  });
});

/* ============================================================
   LAZY IMAGE LOADING
   ============================================================ */
const imgObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const img = entry.target;
      if (img.dataset.src) {
        img.src = img.dataset.src;
        img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
      }
      imgObserver.unobserve(img);
    }
  });
}, { rootMargin: '200px' });

document.querySelectorAll('img[data-src]').forEach(img => imgObserver.observe(img));

// Mark all visible images as loaded
document.querySelectorAll('img[src]').forEach(img => {
  if (img.complete) { img.classList.add('loaded'); }
  else { img.addEventListener('load', () => img.classList.add('loaded'), { once: true }); }
});

/* ============================================================
   STICKY TOUR CTA
   ============================================================ */
const stickyCTA = document.querySelector('.tour-sticky-cta');
if (stickyCTA) {
  const hero = document.querySelector('.tour-detail-hero');
  if (hero) {
    const stickyObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        stickyCTA.classList.toggle('visible', !entry.isIntersecting);
      });
    }, { threshold: 0 });
    stickyObs.observe(hero);
  }
}

/* ============================================================
   HERO PARALLAX (subtle, performance-safe)
   ============================================================ */
const heroImg = document.querySelector('.hero__bg img');
if (heroImg && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (scrolled < window.innerHeight) {
      heroImg.style.transform = `scale(1.04) translateY(${scrolled * 0.2}px)`;
    }
  }, { passive: true });
}

/* ============================================================
   ANIMATED NUMBER COUNTERS
   ============================================================ */
function animateCounter(el) {
  const target = parseFloat(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const duration = 1800;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const value = Math.round(ease * target);
    el.textContent = value + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-target]').forEach(el => counterObserver.observe(el));

/* ============================================================
   FAQ ACCORDION
   ============================================================ */
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const isOpen = item.classList.contains('open');

    // Close all in same category
    const list = item.closest('.faq-list');
    if (list) {
      list.querySelectorAll('.faq-item.open').forEach(openItem => {
        if (openItem !== item) openItem.classList.remove('open');
      });
    }

    item.classList.toggle('open', !isOpen);
  });
});

/* ============================================================
   FAQ CATEGORY NAV
   ============================================================ */
document.querySelectorAll('.faq-nav__btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const cat = btn.dataset.cat;

    document.querySelectorAll('.faq-nav__btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.faq-category').forEach(c => c.classList.remove('active'));

    btn.classList.add('active');
    const target = document.querySelector(`[data-category="${cat}"]`);
    if (target) target.classList.add('active');
  });
});

/* ============================================================
   FILTER SYSTEM (Tours page)
   ============================================================ */
const filterBtns = document.querySelectorAll('.filter-btn');
const tourCards  = document.querySelectorAll('.tour-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;

    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    tourCards.forEach(card => {
      const categories = card.dataset.categories || '';
      if (filter === 'all' || categories.includes(filter)) {
        card.classList.remove('hidden');
        // Stagger re-reveal
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
          card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        }, 30);
      } else {
        card.classList.add('hidden');
        card.style.opacity = '';
        card.style.transform = '';
        card.style.transition = '';
      }
    });
  });
});

/* ============================================================
   VEHICLE SELECTOR
   ============================================================ */
const vehicleSelects = document.querySelectorAll('.selector-control select');
const vehicleCards   = document.querySelectorAll('.vehicle-card');

function updateVehicleRecommendation() {
  const travelers = document.getElementById('sel-travelers')?.value;
  const luggage   = document.getElementById('sel-luggage')?.value;
  const occasion  = document.getElementById('sel-occasion')?.value;

  vehicleCards.forEach(card => {
    const maxPax  = parseInt(card.dataset.maxPax  || '99');
    const lugCap  = card.dataset.luggage  || '';
    const types   = card.dataset.types    || '';

    let score = 0;

    if (travelers) {
      const paxNum = parseInt(travelers);
      if (paxNum <= maxPax && paxNum > maxPax - 4) score += 3;
      else if (paxNum <= maxPax) score += 1;
    }
    if (luggage && lugCap.includes(luggage)) score += 2;
    if (occasion && types.includes(occasion)) score += 2;

    card.classList.toggle('recommended', score >= 4);
    card.classList.remove('hidden');
  });

  // Update result text
  const resultsTitle = document.querySelector('.selector-results__title');
  if (resultsTitle) {
    const recommended = document.querySelector('.vehicle-card.recommended');
    resultsTitle.textContent = recommended
      ? `We recommend: ${recommended.querySelector('.vehicle-card__name')?.textContent}`
      : 'All vehicles shown — select filters to get a recommendation';
  }
}

vehicleSelects.forEach(sel => sel.addEventListener('change', updateVehicleRecommendation));

/* ============================================================
   GALLERY LIGHTBOX (simple)
   ============================================================ */
const galleryItems = document.querySelectorAll('.tour-gallery__item');
if (galleryItems.length > 0) {
  const lightbox = createLightbox();
  document.body.appendChild(lightbox);

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      if (img) openLightbox(lightbox, img.src, img.alt);
    });
  });
}

function createLightbox() {
  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.style.cssText = `
    position: fixed; inset: 0; z-index: 2000;
    background: rgba(8,15,26,0.96); backdrop-filter: blur(10px);
    display: none; align-items: center; justify-content: center;
    cursor: pointer;
  `;
  lb.innerHTML = `
    <button style="
      position: absolute; top: 24px; right: 24px;
      background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);
      color: white; width: 44px; height: 44px; border-radius: 50%;
      font-size: 20px; cursor: pointer; display: flex; align-items: center; justify-content: center;
    ">✕</button>
    <img src="" alt="" style="
      max-width: 90vw; max-height: 88vh;
      border-radius: 12px; object-fit: contain;
      animation: scaleUp 0.3s ease;
    ">
  `;
  lb.addEventListener('click', e => {
    if (e.target === lb || e.target.tagName === 'BUTTON') lb.style.display = 'none';
  });
  return lb;
}

function openLightbox(lb, src, alt) {
  lb.querySelector('img').src = src;
  lb.querySelector('img').alt = alt;
  lb.style.display = 'flex';
}

/* ============================================================
   SMOOTH CURSOR TRAIL (desktop only)
   ============================================================ */
if (window.matchMedia('(pointer: fine)').matches) {
  let cursorDot = document.createElement('div');
  cursorDot.style.cssText = `
    position: fixed; top: 0; left: 0; z-index: 9999;
    width: 6px; height: 6px;
    background: var(--aqua, #83C1C6);
    border-radius: 50%;
    pointer-events: none;
    transform: translate(-50%, -50%);
    transition: transform 0.1s ease, opacity 0.3s ease;
    mix-blend-mode: screen;
  `;
  document.body.appendChild(cursorDot);

  let cursorRing = document.createElement('div');
  cursorRing.style.cssText = `
    position: fixed; top: 0; left: 0; z-index: 9998;
    width: 28px; height: 28px;
    border: 1px solid rgba(131,193,198,0.5);
    border-radius: 50%;
    pointer-events: none;
    transform: translate(-50%, -50%);
    transition: transform 0.15s ease, width 0.3s ease, height 0.3s ease, opacity 0.3s ease;
    mix-blend-mode: screen;
  `;
  document.body.appendChild(cursorRing);

  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX; mouseY = e.clientY;
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top  = mouseY + 'px';
  });

  (function animateRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top  = ringY + 'px';
    requestAnimationFrame(animateRing);
  })();

  // Scale on clickable elements
  document.querySelectorAll('a, button, .tour-card, .exp-card, .service-card, .pkg-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursorRing.style.width  = '44px';
      cursorRing.style.height = '44px';
      cursorRing.style.borderColor = 'rgba(131,193,198,0.8)';
    });
    el.addEventListener('mouseleave', () => {
      cursorRing.style.width  = '28px';
      cursorRing.style.height = '28px';
      cursorRing.style.borderColor = 'rgba(131,193,198,0.5)';
    });
  });
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Trigger scroll once on load
  window.dispatchEvent(new Event('scroll'));

  // Mark current nav page
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach(link => {
    if (link.getAttribute('href') === currentPage) {
      link.classList.add('active');
    }
  });
});
