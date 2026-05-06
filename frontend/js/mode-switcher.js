/* ═══════════════════════════════════════════════════════════════════════════
   Mode Switcher (Anime / Donghua)
   ═══════════════════════════════════════════════════════════════════════════ */

function switchMode(mode) {
  S.mode = mode;
  localStorage.setItem('hk-mode', mode);
  // Update switcher UI
  document.querySelectorAll('.switcher-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
  const indicator = document.getElementById('switcherIndicator');
  if (indicator) {
    indicator.style.transform = mode === 'donghua' ? 'translateX(100%)' : 'translateX(0)';
  }
  // Update nav links visibility for mode-specific items
  const moviesBtn = document.querySelector('.nav-link[data-page="movies"]');
  if (moviesBtn) moviesBtn.style.display = mode === 'donghua' ? 'none' : '';
  const popularBtn = document.querySelector('.nav-link[data-page="popular"]');
  if (popularBtn) popularBtn.style.display = mode === 'donghua' ? 'none' : '';
  // Update mobile bar items visibility
  const mobMovies = document.querySelector('.mob-item[data-page="movies"]');
  if (mobMovies) mobMovies.style.display = mode === 'donghua' ? 'none' : '';
  const mobPopular = document.querySelector('.mob-item[data-page="popular"]');
  if (mobPopular) mobPopular.style.display = mode === 'donghua' ? 'none' : '';
  go('home');
}

function initModeSwitcher() {
  const mode = S.mode;
  document.querySelectorAll('.switcher-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
  const indicator = document.getElementById('switcherIndicator');
  if (indicator && mode === 'donghua') {
    indicator.style.transform = 'translateX(100%)';
  }
  const moviesBtn = document.querySelector('.nav-link[data-page="movies"]');
  if (moviesBtn) moviesBtn.style.display = mode === 'donghua' ? 'none' : '';
  const popularBtn = document.querySelector('.nav-link[data-page="popular"]');
  if (popularBtn) popularBtn.style.display = mode === 'donghua' ? 'none' : '';
  const mobMovies = document.querySelector('.mob-item[data-page="movies"]');
  if (mobMovies) mobMovies.style.display = mode === 'donghua' ? 'none' : '';
  const mobPopular = document.querySelector('.mob-item[data-page="popular"]');
  if (mobPopular) mobPopular.style.display = mode === 'donghua' ? 'none' : '';
}
