/* ============================================================
   MAMA TAVA TRAVEL — Tours Filter System
   Frontend-only category filtering with animated transitions
   ============================================================ */

'use strict';

(function() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const tourCards  = document.querySelectorAll('.tour-card');
  const countEl    = document.querySelector('.tours-count');

  if (!filterBtns.length || !tourCards.length) return;

  // Show all on init
  updateCount();

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';

      // Update active button
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Filter cards with staggered animation
      let visibleIndex = 0;

      tourCards.forEach(card => {
        const categories = (card.dataset.categories || '').toLowerCase();
        const matches = filter === 'all' || categories.includes(filter.toLowerCase());

        if (matches) {
          // Animate in with stagger
          card.classList.remove('hidden');
          card.style.opacity = '0';
          card.style.transform = 'translateY(24px)';
          card.style.transition = 'none';

          const delay = visibleIndex * 70;
          setTimeout(() => {
            card.style.transition = `opacity 0.45s ease ${delay}ms, transform 0.45s cubic-bezier(0.22,1,0.36,1) ${delay}ms`;
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 20);

          visibleIndex++;
        } else {
          // Animate out
          card.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
          card.style.opacity = '0';
          card.style.transform = 'scale(0.96)';
          setTimeout(() => {
            card.classList.add('hidden');
            card.style.opacity = '';
            card.style.transform = '';
            card.style.transition = '';
          }, 220);
        }
      });

      // Update count after animation
      setTimeout(updateCount, 300);
    });
  });

  function updateCount() {
    const visible = document.querySelectorAll('.tour-card:not(.hidden)').length;
    if (countEl) {
      countEl.textContent = `${visible} ${visible === 1 ? 'experiencia' : 'experiencias'}`;
    }
  }
})();
