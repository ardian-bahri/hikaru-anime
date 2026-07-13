/* ═══════════════════════════════════════════════════════════════════════════
   App Initialization
   ═══════════════════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  updateBmDot();
  initModeSwitcher();

  // Parse hash route for deep-linking (e.g. "Open link in new tab")
  const hash = window.location.hash.replace(/^#/, '');
  if (hash) {
    const parts = hash.split('/');
    const page = parts[0];
    const id = parts.slice(1).join('/');
    switch (page) {
      case 'detail': go('detail', { id }); break;
      case 'donghuaDetail': go('donghuaDetail', { slug: id }); break;
      case 'watch': go('watch', { epId: id, animeId: '' }); break;
      case 'donghuaWatch': go('donghuaWatch', { slug: id, detailSlug: '' }); break;
      case 'search': go('search', { q: decodeURIComponent(id) }); break;
      default: go('home'); break;
    }
  } else {
    go('home');
  }
  initScroll();
  initMobileSearchBtn();
  setTimeout(() => document.getElementById('loader').classList.add('gone'), 600);

  // Restore username
  const u = localStorage.getItem('hk-user');
  if (u) {
    const el = document.getElementById('commentUsername');
    if (el) el.value = u;
  }

  // Live Search Preview (Desktop)
  const searchInput = document.getElementById('searchInput');
  const clearDesktop = document.getElementById('clearDesktop');
  if (searchInput) {
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
      if (clearDesktop) clearDesktop.classList.toggle('show', e.target.value.length > 0);
      clearTimeout(searchTimeout);
      const q = e.target.value.trim();
      const container = document.getElementById('searchSuggestions');
      if (!q) {
        if(container) container.classList.remove('show');
        return;
      }
      searchTimeout = setTimeout(() => showSearchSuggestions(q), 400);
    });
  }

  // Mobile search clear button
  const mobInput = document.getElementById('mobileSearchInput');
  const clearMobile = document.getElementById('clearMobile');
  if (mobInput) {
    mobInput.addEventListener('input', (e) => {
      if (clearMobile) clearMobile.classList.toggle('show', e.target.value.length > 0);
    });
  }

  // Hide suggestions when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#navSearchBox')) {
      const sugg = document.getElementById('searchSuggestions');
      if (sugg) sugg.classList.remove('show');
    }
  });
});

// ─── Scroll ─────────────────────────────────────────────────────────────────
function initScroll() {
  window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 20);
  });
}
