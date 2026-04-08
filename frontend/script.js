/* ═══════════════════════════════════════════════════════════════════════════
   HIKARU WATCH — Anime + Donghua Streaming
   Modern SPA with routing, streaming, ratings, comments, bookmarks
   ═══════════════════════════════════════════════════════════════════════════ */

const API = '/api';
const HERO_MS = 6000;

// State
const S = {
  page: 'home',
  mode: localStorage.getItem('hk-mode') || 'anime', // 'anime' or 'donghua'
  heroIdx: 0,
  heroTimer: null,
  animeId: null,
  rating: 0,
  bookmarks: JSON.parse(localStorage.getItem('hk-bm') || '[]'),
};

// ─── Mode Switcher ──────────────────────────────────────────────────────────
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
  // Update mobile donghua button
  document.querySelectorAll('.mob-item[data-page="donghua"]').forEach(b => {
    b.classList.toggle('active', mode === 'donghua');
  });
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
}

// ─── Init ───────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateBmDot();
  initModeSwitcher();
  go('home');
  initScroll();
  initMobileSearchBtn();
  setTimeout(() => document.getElementById('loader').classList.add('gone'), 600);

  // Restore username
  const u = localStorage.getItem('hk-user');
  if (u) {
    const el = document.getElementById('commentUsername');
    if (el) el.value = u;
  }

  // Live Search Preview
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

// ─── Mobile Search ──────────────────────────────────────────────────────────
function initMobileSearchBtn() {
  const mq = window.matchMedia('(max-width: 900px)');
  const btn = document.getElementById('mobileSearchToggle');
  const check = () => { btn.style.display = mq.matches ? 'flex' : 'none'; };
  check(); mq.addEventListener('change', check);
}

function toggleMobileSearch() {
  const p = document.getElementById('mobileSearch');
  p.classList.toggle('show');
  if (p.classList.contains('show')) document.getElementById('mobileSearchInput').focus();
}

// ─── Search ─────────────────────────────────────────────────────────────────
function doSearch(val) {
  const q = val || document.getElementById('searchInput').value.trim();
  if (!q) return;
  document.getElementById('mobileSearch').classList.remove('show');
  S_hideSearch();
  go('search', { q });
}

async function showSearchSuggestions(q) {
  const container = document.getElementById('searchSuggestions');
  if (!container) return;
  try {
    if (S.mode === 'donghua') {
      const d = await api(`/donghua/search?q=${encodeURIComponent(q)}`);
      const list = (d.data || []).slice(0, 5);
      if (!list.length) {
        container.innerHTML = '<div style="padding:10px 14px;color:var(--text-400);font-size:0.85rem">Tidak ditemukan</div>';
      } else {
        container.innerHTML = list.map(a => `
          <div class="search-sugg-item" onclick="S_hideSearch(); go('donghuaDetail',{slug:'${a.slug}'})">
            <img src="${a.poster}" class="search-sugg-img" alt="${esc(a.title)}">
            <div class="search-sugg-title">${esc(a.title)}</div>
            <span class="search-sugg-badge donghua">Donghua</span>
          </div>
        `).join('');
      }
    } else {
      const d = (await api(`/search?q=${encodeURIComponent(q)}`)).data;
      const list = d.animeList?.slice(0, 5) || [];
      if (!list.length) {
        container.innerHTML = '<div style="padding:10px 14px;color:var(--text-400);font-size:0.85rem">Tidak ditemukan</div>';
      } else {
        container.innerHTML = list.map(a => `
          <div class="search-sugg-item" onclick="S_hideSearch(); go('detail',{id:'${a.animeId}'})">
            <img src="${a.poster}" class="search-sugg-img" alt="${esc(a.title)}">
            <div class="search-sugg-title">${esc(a.title)}</div>
          </div>
        `).join('');
      }
    }
    container.classList.add('show');
  } catch(e) {
    container.innerHTML = '<div style="padding:10px 14px;color:var(--rose);font-size:0.85rem">Error mencari.</div>';
    container.classList.add('show');
  }
}

function S_hideSearch() {
  const container = document.getElementById('searchSuggestions');
  if (container) container.classList.remove('show');
  
  const minput = document.getElementById('mobileSearchInput');
  if (minput && minput.value) { minput.value = ''; minput.dispatchEvent(new Event('input', { bubbles: true })); }
  
  const input = document.getElementById('searchInput');
  if (input && input.value) { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); }
}

function clearSearchInput(id) {
  const input = document.getElementById(id);
  if (input) {
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  }
}

// ─── Router ─────────────────────────────────────────────────────────────────
function go(page, p = {}) {
  S.page = page;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  const main = document.getElementById('main');
  main.innerHTML = '';
  document.getElementById('footer').style.display = 'block';

  // Update nav active states
  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.dataset.page === page);
  });
  document.querySelectorAll('.mob-item').forEach(l => {
    l.classList.toggle('active', l.dataset.page === page);
  });

  const isDonghua = S.mode === 'donghua';
  const label = isDonghua ? 'Donghua' : 'Anime';

  switch (page) {
    case 'home': isDonghua ? renderDonghuaHome() : renderHome(); break;
    case 'recent': isDonghua ? renderDonghuaListing('latest', '🆕 Donghua Terbaru') : renderListing('recent', '🆕 Anime Terbaru'); break;
    case 'ongoing': isDonghua ? renderDonghuaListing('ongoing', '📺 Ongoing Donghua') : renderListing('ongoing', '📺 Ongoing Anime'); break;
    case 'popular': renderListing('popular', '🔥 Popular Anime'); break;
    case 'movies': renderListing('movies', '🎬 Anime Movies'); break;
    case 'completed': isDonghua ? renderDonghuaListing('completed', '✅ Completed Donghua') : renderListing('completed', '✅ Completed Anime'); break;
    case 'genre': isDonghua ? renderDonghuaGenres() : renderGenres(); break;
    case 'genreDetail': isDonghua ? renderDonghuaListing('genres/' + p.id, '📁 Genre: ' + p.title) : renderListing('genres/' + p.id, '📁 Genre: ' + p.title); break;
    case 'schedule': isDonghua ? renderDonghuaSchedule() : renderSchedule(); break;
    case 'bookmarks': renderBookmarks(); break;
    case 'search': isDonghua ? renderDonghuaSearch(p.q) : renderSearch(p.q); break;
    case 'detail': renderDetail(p.id); break;
    case 'donghuaDetail': renderDonghuaDetail(p.slug); break;
    case 'watch': renderWatch(p.epId, p.animeId); break;
    case 'donghuaWatch': renderDonghuaWatch(p.slug, p.detailSlug); break;
  }
}

// ─── API ────────────────────────────────────────────────────────────────────
async function api(path) {
  const r = await fetch(`${API}${path}`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

// ─── Toast ──────────────────────────────────────────────────────────────────
function toast(msg, type = 'inf') {
  const c = document.getElementById('toasts');
  const icons = { ok: '✅', err: '❌', inf: 'ℹ️' };
  const d = document.createElement('div');
  d.className = `toast ${type}`;
  d.innerHTML = `<span>${icons[type]||'ℹ️'}</span> ${msg}`;
  c.appendChild(d);
  setTimeout(() => d.remove(), 3000);
}

// ─── Skeletons ──────────────────────────────────────────────────────────────
function skelCards(n = 12) {
  return Array(n).fill('').map(() =>
    `<div class="skel-card"><div class="skel skel-img"></div><div class="skel skel-line"></div><div class="skel skel-line-sm"></div></div>`
  ).join('');
}

// ─── HOME ───────────────────────────────────────────────────────────────────
async function renderHome() {
  const m = document.getElementById('main');
  m.innerHTML = `
    <div class="hero"><div style="width:100%;height:100%" class="skel"></div></div>
    <div class="container">
      <div class="section"><div class="section-head"><h2 class="section-title">🆕 Anime Terbaru <span class="section-bar"></span></h2></div><div class="grid">${skelCards(12)}</div></div>
    </div>`;

  try {
    const d = (await api('/home')).data;
    const recent = d.recent?.animeList || [];
    const top10 = d.top10?.animeList || [];
    const movies = d.movie?.animeList || [];

    // Hero uses first 5 recent
    const heroItems = recent.slice(0, 5);

    m.innerHTML = `
      <!-- Hero -->
      <div class="hero" id="hero">
        ${heroItems.map((a, i) => `
          <div class="hero-slide ${i === 0 ? 'active' : ''}">
            <img src="${a.poster}" alt="${a.title}" loading="lazy">
            <div class="hero-gradient"></div>
            <div class="hero-body">
              <div class="hero-label">🔥 Terbaru</div>
              <h2 class="hero-title">${a.title}</h2>
              <div class="hero-meta">
                <span>📺 EP ${a.episodes || '?'}</span>
                <span>🕐 ${a.releasedOn || ''}</span>
              </div>
              <div class="hero-btns">
                <button class="btn btn-accent" onclick="go('detail',{id:'${a.animeId}'})">▶ Tonton</button>
                <button class="btn btn-ghost" onclick="go('detail',{id:'${a.animeId}'})">ℹ Detail</button>
              </div>
            </div>
          </div>
        `).join('')}
        <div class="hero-dots">
          ${heroItems.map((_, i) => `<div class="hero-dot ${i === 0 ? 'active' : ''}" onclick="heroGo(${i})"></div>`).join('')}
        </div>
      </div>

      <div class="container">
        <!-- Recent -->
        <div class="section">
          <div class="section-head">
            <h2 class="section-title">🆕 Anime Terbaru <span class="section-bar"></span></h2>
            <a class="section-more" href="#" onclick="go('recent');return false;">Lihat Semua →</a>
          </div>
          <div class="grid">${cards(recent)}</div>
        </div>

        <!-- Top 10 -->
        ${top10.length ? `
        <div class="section">
          <div class="section-head">
            <h2 class="section-title">🏆 Top 10 Minggu Ini <span class="section-bar"></span></h2>
            <a class="section-more" href="#" onclick="go('popular');return false;">Lihat Semua →</a>
          </div>
          <div class="top10-grid">
            ${top10.map((a, i) => `
              <div class="top10-card" onclick="go('detail',{id:'${a.animeId}'})" style="animation-delay:${i * 0.05}s">
                <div class="top10-rank ${i < 3 ? 'gold' : ''}">${a.rank || i + 1}</div>
                <div class="top10-poster"><img src="${a.poster}" alt="${a.title}" loading="lazy"></div>
                <div class="top10-info">
                  <div class="top10-name">${a.title}</div>
                  ${a.score ? `<div class="top10-score">⭐ ${a.score}</div>` : '<div class="top10-score" style="color:var(--text-500)">Belum ada skor</div>'}
                </div>
              </div>
            `).join('')}
          </div>
        </div>` : ''}

        <!-- Movies -->
        ${movies.length ? `
        <div class="section">
          <div class="section-head">
            <h2 class="section-title">🎬 Anime Movie <span class="section-bar"></span></h2>
            <a class="section-more" href="#" onclick="go('movies');return false;">Lihat Semua →</a>
          </div>
          <div class="grid">${movies.map((a, i) => `
            <div class="card" style="animation-delay:${i * 0.04}s" onclick="go('detail',{id:'${a.animeId}'})">
              <div class="card-img">
                <img src="${a.poster}" alt="${a.title}" loading="lazy">
                <div class="card-play"><div class="card-play-icon">▶</div></div>
              </div>
              <div class="card-body">
                <div class="card-name">${a.title}</div>
                <div class="card-sub">${a.releaseDate ? `<span>📅 ${a.releaseDate}</span>` : ''}</div>
              </div>
            </div>
          `).join('')}</div>
        </div>` : ''}
      </div>
    `;

    startHero(heroItems.length);
    applyDelay();
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat data.</p><button class="btn btn-accent" style="margin-top:14px" onclick="go('home')">🔄 Coba Lagi</button></div></div>`;
  }
}

// ─── Cards ──────────────────────────────────────────────────────────────────
function cards(list) {
  return list.map((a, i) => `
    <div class="card" style="animation-delay:${i * 0.04}s" onclick="go('detail',{id:'${a.animeId}'})">
      <div class="card-img">
        <img src="${a.poster}" alt="${a.title}" loading="lazy">
        <div class="card-play"><div class="card-play-icon">▶</div></div>
        ${a.episodes ? `<div class="card-badge">EP ${a.episodes}</div>` : ''}
        ${a.score ? `<div class="card-score">⭐ ${a.score}</div>` : ''}
      </div>
      <div class="card-body">
        <div class="card-name">${a.title}</div>
        <div class="card-sub">
          ${a.type ? `<span>${a.type}</span>` : ''}
          ${a.status ? `<span>• ${a.status}</span>` : ''}
          ${a.releasedOn ? `<span>• ${a.releasedOn}</span>` : ''}
        </div>
      </div>
    </div>
  `).join('');
}

function applyDelay() {
  document.querySelectorAll('.card').forEach((c, i) => {
    c.style.animationDelay = `${i * 0.04}s`;
  });
}

// ─── Hero ────────────────────────────────────────────────────────────────────
function startHero(count) {
  if (S.heroTimer) clearInterval(S.heroTimer);
  S.heroIdx = 0;
  S.heroTimer = setInterval(() => { S.heroIdx = (S.heroIdx + 1) % count; updateHero(); }, HERO_MS);
}

function heroGo(i) {
  S.heroIdx = i;
  updateHero();
  if (S.heroTimer) clearInterval(S.heroTimer);
  const slides = document.querySelectorAll('.hero-slide');
  S.heroTimer = setInterval(() => { S.heroIdx = (S.heroIdx + 1) % slides.length; updateHero(); }, HERO_MS);
}

function updateHero() {
  document.querySelectorAll('.hero-slide').forEach((s, i) => s.classList.toggle('active', i === S.heroIdx));
  document.querySelectorAll('.hero-dot').forEach((d, i) => d.classList.toggle('active', i === S.heroIdx));
}

// ─── Listing Pages ──────────────────────────────────────────────────────────
let currentListing = { endpoint: '', page: 1, loading: false };

async function renderListing(endpoint, title) {
  const m = document.getElementById('main');
  currentListing = { endpoint, page: 1, loading: true };
  m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><div class="section-head"><h2 class="section-title">${title} <span class="section-bar"></span></h2></div><div class="grid" id="listingGrid">${skelCards(18)}</div></div>`;

  try {
    const d = (await api(`/${endpoint}?page=1`)).data;
    const list = d.animeList || [];
    currentListing.loading = false;
    m.innerHTML = `
      <div class="container page-fade" style="padding-top:28px">
        <button class="back-btn" onclick="go('home')">← Kembali</button>
        <div class="section-head"><h2 class="section-title">${title} <span class="section-bar"></span></h2></div>
        <div class="grid" id="listingGrid">${cards(list)}</div>
        ${list.length > 0 ? `<div class="load-more-wrap" style="text-align:center;margin-top:30px;padding-bottom:30px;"><button class="btn btn-accent" id="loadMoreBtn" onclick="loadMoreListing()">⬇ Muat Lebih Banyak</button></div>` : ''}
      </div>`;
    applyDelay();
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat.</p></div></div>`;
  }
}

async function loadMoreListing() {
  if (currentListing.loading) return;
  currentListing.loading = true;
  const btn = document.getElementById('loadMoreBtn');
  if (btn) btn.innerHTML = 'Memuat...';
  
  currentListing.page += 1;
  try {
    const d = (await api(`/${currentListing.endpoint}?page=${currentListing.page}`)).data;
    const list = d.animeList || [];
    if (list.length > 0) {
      const grid = document.getElementById('listingGrid');
      grid.insertAdjacentHTML('beforeend', cards(list));
      applyDelay();
      if (btn) btn.innerHTML = '⬇ Muat Lebih Banyak';
    } else {
      if (btn) btn.outerHTML = '<p style="color:var(--text-300);">Tidak ada lagi anime.</p>';
    }
  } catch (e) {
    if (btn) btn.innerHTML = 'Gagal muat, Coba Lagi';
    currentListing.page -= 1;
  }
  currentListing.loading = false;
}

// ─── Genres ───────────────────────────────────────────────────────────────────
async function renderGenres() {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><div class="section-head"><h2 class="section-title">📂 Daftar Genre <span class="section-bar"></span></h2></div><div class="skel" style="height:300px;border-radius:12px"></div></div>`;

  try {
    const d = (await api('/genres')).data;
    const list = d.genreList || d || [];
    m.innerHTML = `
      <div class="container page-fade" style="padding-top:28px">
        <button class="back-btn" onclick="go('home')">← Kembali</button>
        <div class="section-head"><h2 class="section-title">📂 Daftar Genre <span class="section-bar"></span></h2></div>
        <div class="genre-grid">
          ${list.map((g, i) => `
            <div class="genre-card" style="animation-delay:${(i%15)*0.03}s" onclick="go('genreDetail', {id: '${g.genreId}', title: '${g.title}'})">
              ${g.title}
            </div>
          `).join('')}
        </div>
      </div>`;
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><button class="back-btn" onclick="go('home')">← Kembali</button><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat genre.</p></div></div>`;
  }
}

// ─── Search ─────────────────────────────────────────────────────────────────
async function renderSearch(q) {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><p style="color:var(--text-300);margin-bottom:16px">Mencari: <strong style="color:var(--accent-bright)">"${esc(q)}"</strong></p><div class="grid">${skelCards(8)}</div></div>`;

  try {
    const d = (await api(`/search?q=${encodeURIComponent(q)}`)).data;
    const list = d.animeList || [];
    m.innerHTML = `
      <div class="container page-fade" style="padding-top:28px">
        <button class="back-btn" onclick="go('home')">← Kembali</button>
        <p style="color:var(--text-300);margin-bottom:20px">Hasil: <strong style="color:var(--accent-bright)">"${esc(q)}"</strong> — ${list.length} ditemukan</p>
        ${list.length ? `<div class="grid">${cards(list)}</div>` : `<div class="empty-box"><div class="empty-icon">🔍</div><p>Tidak ditemukan.</p></div>`}
      </div>`;
    applyDelay();
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal mencari.</p></div></div>`;
  }
}

// ─── Detail ─────────────────────────────────────────────────────────────────
async function renderDetail(id) {
  const m = document.getElementById('main');
  S.animeId = id;

  m.innerHTML = `
    <div class="detail-banner skel" style="height:400px"></div>
    <div class="container detail-body" style="margin-top:-180px;position:relative;z-index:2">
      <div class="detail-top"><div class="detail-poster skel" style="width:220px;height:330px"></div>
      <div class="detail-info" style="flex:1"><div class="skel" style="height:28px;width:60%;margin-bottom:8px;border-radius:8px"></div><div class="skel" style="height:80px;width:100%;border-radius:8px"></div></div></div>
    </div>`;

  try {
    const d = (await api(`/anime/${id}`)).data;
    const [rat, com] = await Promise.all([api(`/ratings/${id}`), api(`/comments/${id}`)]);
    buildDetail(d, rat.data, com.data);
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><button class="back-btn" onclick="go('home')">← Kembali</button><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat detail.</p></div></div>`;
  }
}

function buildDetail(a, rat, com) {
  const m = document.getElementById('main');
  const isBm = S.bookmarks.some(b => b.animeId === S.animeId);
  const title = a.english || a.title || a.japanese || 'Anime';
  const firstEp = a.episodeList?.length ? a.episodeList[a.episodeList.length - 1] : null;

  m.innerHTML = `
    <div class="page-fade">
      <div class="detail-banner"><img src="${a.poster}" alt="${title}"><div class="detail-banner-gradient"></div></div>
      <div class="container detail-body">
        <button class="back-btn" onclick="go('home')">← Kembali</button>
        <div class="detail-top">
          <div class="detail-poster"><img src="${a.poster}" alt="${title}"></div>
          <div class="detail-info">
            <h1 class="detail-title">${title}</h1>
            ${a.japanese ? `<p class="detail-jp">${a.japanese}</p>` : ''}
            <div class="detail-genres">${(a.genreList||[]).map(g=>`<span class="genre-chip">${g.title}</span>`).join('')}</div>
            <div class="detail-stats">
              ${a.score ? `<div class="stat-box"><div class="stat-label">Score</div><div class="stat-value">⭐ ${typeof a.score === 'object' ? a.score.value : a.score}</div></div>` : ''}
              ${a.type ? `<div class="stat-box"><div class="stat-label">Type</div><div class="stat-value">${a.type}</div></div>` : ''}
              ${a.status ? `<div class="stat-box"><div class="stat-label">Status</div><div class="stat-value">${a.status}</div></div>` : ''}
              ${a.duration ? `<div class="stat-box"><div class="stat-label">Durasi</div><div class="stat-value">${a.duration}</div></div>` : ''}
              ${a.studios ? `<div class="stat-box"><div class="stat-label">Studios</div><div class="stat-value">${a.studios}</div></div>` : ''}
              ${a.aired ? `<div class="stat-box"><div class="stat-label">Aired</div><div class="stat-value">${a.aired}</div></div>` : ''}
            </div>
            <div class="detail-btns">
              ${firstEp ? `<button class="btn btn-accent" onclick="go('watch',{epId:'${firstEp.episodeId}',animeId:'${S.animeId}'})">▶ Tonton EP ${firstEp.title}</button>` : ''}
              <button class="btn btn-ghost" id="bmToggle" onclick="toggleBm('${S.animeId}','${esc(title)}','${a.poster}')">${isBm ? '❤️ Tersimpan' : '🤍 Bookmark'}</button>
            </div>
          </div>
        </div>

        ${a.synopsis?.paragraphs?.length ? `<div class="detail-synopsis"><h3>📖 Sinopsis</h3>${a.synopsis.paragraphs.map(p=>`<p>${p}</p>`).join('')}</div>` : ''}

        ${a.episodeList?.length ? `
        <div class="ep-section">
          <h3>📋 Episode (${a.episodeList.length})</h3>
          <div class="ep-list">
            ${a.episodeList.map(ep => `
              <div class="ep-item" onclick="go('watch',{epId:'${ep.episodeId}',animeId:'${S.animeId}'})">
                <div style="display:flex;align-items:center">
                  <div class="ep-num">${ep.title}</div>
                  <div class="ep-name">Episode ${ep.title}</div>
                </div>
                <span class="ep-arrow">→</span>
              </div>
            `).join('')}
          </div>
        </div>` : ''}

        <!-- Rating -->
        <div class="rating-box">
          <h3>⭐ Rating</h3>
          <div class="rating-display">
            <div class="rating-num" id="rAvg">${rat.average || 0}</div>
            <div>
              <div class="stars-row" id="rStars">${starsHtml(rat.average||0)}</div>
              <div class="rating-label" id="rCount">${rat.count||0} rating</div>
            </div>
          </div>
          <p style="font-size:0.85rem;color:var(--text-300);margin-bottom:6px">Beri rating:</p>
          <div class="stars-input" id="starsIn">
            ${[1,2,3,4,5].map(n=>`<span class="star-btn" data-r="${n}" onclick="pickStar(${n})" onmouseenter="hoverStar(${n})" onmouseleave="unhoverStar()">☆</span>`).join('')}
          </div>
          <button class="btn btn-accent" onclick="sendRating()" style="margin-top:4px">Kirim Rating</button>
        </div>

        <!-- Comments -->
        <div class="comments">
          <h3>💬 Komentar</h3>
          <div class="comment-form">
            <input type="text" id="commentUsername" placeholder="Nama kamu..." maxlength="30" value="${esc(localStorage.getItem('hk-user')||'')}">
            <textarea id="commentText" placeholder="Tulis komentar..." maxlength="500"></textarea>
            <button class="btn btn-accent" onclick="sendComment()">📨 Kirim</button>
          </div>
          <div class="comment-list" id="comList">${renderComments(com)}</div>
        </div>
      </div>
    </div>`;
}

function starsHtml(v) {
  return [1,2,3,4,5].map(n => `<span class="s ${n <= Math.round(v) ? 'on' : ''}">★</span>`).join('');
}

// ─── Star Interaction ───────────────────────────────────────────────────────
function pickStar(n) { S.rating = n; setStar(n); }
function hoverStar(n) { setStar(n); }
function unhoverStar() { setStar(S.rating); }
function setStar(n) {
  document.querySelectorAll('#starsIn .star-btn').forEach((s, i) => {
    s.textContent = i < n ? '★' : '☆';
    s.classList.toggle('active', i < n);
  });
}

async function sendRating() {
  if (!S.rating) { toast('Pilih rating dulu!', 'err'); return; }
  try {
    const r = await (await fetch(`${API}/ratings/${S.animeId}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating: S.rating })
    })).json();
    if (r.status === 'success') {
      document.getElementById('rAvg').textContent = r.data.average;
      document.getElementById('rStars').innerHTML = starsHtml(r.data.average);
      document.getElementById('rCount').textContent = `${r.data.count} rating`;
      toast(`Rating ${S.rating}⭐ dikirim!`, 'ok');
      S.rating = 0; setStar(0);
    }
  } catch (e) { toast('Gagal mengirim rating.', 'err'); }
}

// ─── Comments ───────────────────────────────────────────────────────────────
function renderComments(list) {
  if (!list?.length) return `<div class="empty-box" style="padding:24px"><p>Belum ada komentar. Jadilah pertama! 💬</p></div>`;
  return list.map(c => `
    <div class="comment-item">
      <div class="comment-head">
        <div class="comment-avatar"><img src="${c.avatar}" alt="${esc(c.username)}" loading="lazy"></div>
        <span class="comment-user">${esc(c.username)}</span>
        <span class="comment-time">${timeFmt(c.timestamp)}</span>
      </div>
      <div class="comment-text">${esc(c.text)}</div>
    </div>
  `).join('');
}

async function sendComment() {
  const u = document.getElementById('commentUsername').value.trim();
  const t = document.getElementById('commentText').value.trim();
  if (!u) { toast('Masukkan nama!', 'err'); return; }
  if (!t) { toast('Tulis komentar!', 'err'); return; }

  try {
    const r = await (await fetch(`${API}/comments/${S.animeId}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: u, text: t })
    })).json();
    if (r.status === 'success') {
      const cl = document.getElementById('comList');
      const empty = cl.querySelector('.empty-box');
      if (empty) empty.remove();
      cl.insertAdjacentHTML('afterbegin', `
        <div class="comment-item">
          <div class="comment-head">
            <div class="comment-avatar"><img src="${r.data.avatar}" alt="${esc(r.data.username)}"></div>
            <span class="comment-user">${esc(r.data.username)}</span>
            <span class="comment-time">Baru saja</span>
          </div>
          <div class="comment-text">${esc(r.data.text)}</div>
        </div>`);
      document.getElementById('commentText').value = '';
      localStorage.setItem('hk-user', u);
      toast('Komentar dikirim! 💬', 'ok');
    }
  } catch (e) { toast('Gagal mengirim.', 'err'); }
}

// ─── Watch ──────────────────────────────────────────────────────────────────
async function renderWatch(epId, animeId) {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container" style="padding-top:20px"><div class="skel" style="height:24px;width:40%;margin-bottom:16px;border-radius:8px"></div><div class="player-box skel"></div></div>`;

  try {
    const d = (await api(`/episode/${epId}`)).data;
    buildWatch(d, animeId);
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><button class="back-btn" onclick="go('detail',{id:'${animeId}'})">← Kembali</button><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat episode.</p></div></div>`;
  }
}

function buildWatch(ep, animeId) {
  const m = document.getElementById('main');
  const qs = ep.server?.qualities?.filter(q => q.serverList?.length > 0) || [];
  const url = ep.defaultStreamingUrl || '';

  m.innerHTML = `
    <div class="container page-fade" style="padding-top:20px">
      <button class="back-btn" onclick="go('detail',{id:'${animeId}'})">← Kembali</button>
      <h2 style="font-family:'Sora',sans-serif;font-size:1.3rem;font-weight:700;margin-bottom:16px">${ep.title}</h2>

      <div class="player-box" id="playerBox">
        ${url ? `<iframe src="${url}" allowfullscreen allow="autoplay; encrypted-media" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>`
             : `<div class="empty-box" style="height:100%;display:flex;align-items:center;justify-content:center"><p>Pilih server</p></div>`}
      </div>

      <div class="player-bar">
        <div style="display:flex;flex-direction:column;gap:10px">
          ${qs.length ? `
            <div class="quality-group" id="qTabs">
              ${qs.map((q, i) => `<button class="q-tab ${i === 0 ? 'active' : ''}" onclick="pickQuality(${i})">${q.title}</button>`).join('')}
            </div>
            <div class="server-group" id="srvGroup">
              <label>Server:</label>
              ${qs[0].serverList.map((s, i) => `<button class="srv-btn ${i === 0 ? 'active' : ''}" onclick="pickServer('${s.serverId}',this)">${s.title}</button>`).join('')}
            </div>
          ` : ''}
        </div>
        <div class="ep-nav">
          ${ep.hasPrevEpisode && ep.prevEpisode ? `<button class="btn btn-ghost" onclick="go('watch',{epId:'${ep.prevEpisode.episodeId}',animeId:'${animeId}'})">⬅ Prev</button>` : ''}
          ${ep.hasNextEpisode && ep.nextEpisode ? `<button class="btn btn-accent" onclick="go('watch',{epId:'${ep.nextEpisode.episodeId}',animeId:'${animeId}'})">Next ➡</button>` : ''}
        </div>
      </div>
    </div>`;

  window._wq = qs;
}

function pickQuality(i) {
  const qs = window._wq || [];
  if (!qs[i]) return;
  document.querySelectorAll('#qTabs .q-tab').forEach((t, j) => t.classList.toggle('active', j === i));
  const sg = document.getElementById('srvGroup');
  const srvs = qs[i].serverList;
  sg.innerHTML = `<label>Server:</label>${srvs.map((s, j) => `<button class="srv-btn ${j===0?'active':''}" onclick="pickServer('${s.serverId}',this)">${s.title}</button>`).join('')}`;
  if (srvs.length) pickServer(srvs[0].serverId, sg.querySelectorAll('.srv-btn')[0]);
}

async function pickServer(id, btn) {
  document.querySelectorAll('.srv-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  try {
    const d = (await api(`/server/${id}`)).data;
    if (d?.url) {
      document.getElementById('playerBox').innerHTML = `<iframe src="${d.url}" allowfullscreen allow="autoplay; encrypted-media" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>`;
    }
  } catch (e) { toast('Server gagal. Coba lain.', 'err'); }
}

// ─── Schedule ───────────────────────────────────────────────────────────────
async function renderSchedule() {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><div class="section-head"><h2 class="section-title">📅 Jadwal Anime <span class="section-bar"></span></h2></div><div class="schedule-grid">${Array(7).fill('').map(()=>`<div class="skel-card"><div class="skel" style="height:40px"></div><div style="padding:10px"><div class="skel" style="height:44px;margin-bottom:6px;border-radius:6px"></div><div class="skel" style="height:44px;margin-bottom:6px;border-radius:6px"></div></div></div>`).join('')}</div></div>`;

  try {
    const d = (await api('/schedule')).data;
    const days = d.days || d || [];
    const dayMap = { Monday:'Senin', Tuesday:'Selasa', Wednesday:'Rabu', Thursday:'Kamis', Friday:'Jumat', Saturday:'Sabtu', Sunday:'Minggu' };
    const todayIdx = new Date().getDay();
    const todayEn = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][todayIdx];

    m.innerHTML = `
      <div class="container page-fade" style="padding-top:28px">
        <button class="back-btn" onclick="go('home')">← Kembali</button>
        <div class="section-head"><h2 class="section-title">📅 Jadwal Anime <span class="section-bar"></span></h2></div>
        <div class="schedule-grid">
          ${days.map(dayData => `
            <div class="sched-card">
              <div class="sched-day ${dayData.day === todayEn ? 'today' : ''}">${dayData.day === todayEn ? '📌 ' : ''}${dayMap[dayData.day] || dayData.day}</div>
              <div class="sched-list">
                ${(dayData.animeList||[]).map(a => `
                  <div class="sched-item" onclick="go('detail',{id:'${a.animeId}'})">
                    <img src="${a.poster}" alt="${a.title}" loading="lazy">
                    <div class="sched-name">${a.title}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat jadwal.</p></div></div>`;
  }
}

// ─── Bookmarks ──────────────────────────────────────────────────────────────
function renderBookmarks() {
  const m = document.getElementById('main');
  if (!S.bookmarks.length) {
    m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><button class="back-btn" onclick="go('home')">← Kembali</button><div class="section-head"><h2 class="section-title">🔖 Bookmark <span class="section-bar"></span></h2></div><div class="empty-box"><div class="empty-icon">📚</div><h3>Belum ada bookmark</h3><p>Simpan anime dari halaman detail.</p><button class="btn btn-accent" style="margin-top:14px" onclick="go('home')">🏠 Jelajahi</button></div></div>`;
    return;
  }
  m.innerHTML = `
    <div class="container page-fade" style="padding-top:28px">
      <button class="back-btn" onclick="go('home')">← Kembali</button>
      <div class="section-head"><h2 class="section-title">🔖 Bookmark (${S.bookmarks.length}) <span class="section-bar"></span></h2></div>
      <div class="grid">${S.bookmarks.map((b, i) => `
        <div class="card" style="animation-delay:${i*0.04}s" onclick="go('detail',{id:'${b.animeId}'})">
          <div class="card-img">
            <img src="${b.poster}" alt="${b.title}" loading="lazy">
            <div class="card-play"><div class="card-play-icon">▶</div></div>
          </div>
          <div class="card-body">
            <div class="card-name">${b.title}</div>
            <div class="card-sub"><span style="color:var(--rose);cursor:pointer" onclick="event.stopPropagation();rmBm('${b.animeId}')">🗑 Hapus</span></div>
          </div>
        </div>
      `).join('')}</div>
    </div>`;
  applyDelay();
}

function updateBmDot() {
  const d = document.getElementById('bmDot');
  if (d) d.classList.toggle('show', S.bookmarks.length > 0);
}

function toggleBm(id, title, poster) {
  const idx = S.bookmarks.findIndex(b => b.animeId === id);
  if (idx > -1) { S.bookmarks.splice(idx, 1); toast('Bookmark dihapus', 'inf'); }
  else { S.bookmarks.push({ animeId: id, title, poster }); toast('Ditambahkan ke bookmark! 🔖', 'ok'); }
  localStorage.setItem('hk-bm', JSON.stringify(S.bookmarks));
  updateBmDot();
  const btn = document.getElementById('bmToggle');
  if (btn) btn.innerHTML = S.bookmarks.some(b => b.animeId === id) ? '❤️ Tersimpan' : '🤍 Bookmark';
}

function rmBm(id) {
  S.bookmarks = S.bookmarks.filter(b => b.animeId !== id);
  localStorage.setItem('hk-bm', JSON.stringify(S.bookmarks));
  updateBmDot();
  toast('Bookmark dihapus', 'inf');
  renderBookmarks();
}

// ─── Utilities ──────────────────────────────────────────────────────────────
function esc(s) { if (!s) return ''; const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

function timeFmt(iso) {
  try {
    const d = new Date(iso), now = new Date(), diff = now - d;
    const m = Math.floor(diff/60000), h = Math.floor(diff/3600000), dd = Math.floor(diff/86400000);
    if (m < 1) return 'Baru saja';
    if (m < 60) return `${m} menit lalu`;
    if (h < 24) return `${h} jam lalu`;
    if (dd < 7) return `${dd} hari lalu`;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch { return ''; }
}

// ═══════════════════════════════════════════════════════════════════════════
// DONGHUA SECTION
// ═══════════════════════════════════════════════════════════════════════════

function donghuaCards(list) {
  return list.map((a, i) => {
    // If slug contains episode info, extract the series slug
    const isEpisode = /-episode-\d+/.test(a.slug);
    const detailSlug = isEpisode ? a.slug.replace(/-episode-\d+.*$/, '') : a.slug;
    const onclick = isEpisode
      ? `go('donghuaWatch',{slug:'${a.slug}',detailSlug:'${detailSlug}'})`
      : `go('donghuaDetail',{slug:'${a.slug}'})`;
    return `
    <div class="card donghua-card" style="animation-delay:${i * 0.04}s" onclick="${onclick}">
      <div class="card-img">
        <img src="${a.poster}" alt="${esc(a.title)}" loading="lazy">
        <div class="card-play"><div class="card-play-icon">▶</div></div>
        ${a.current_episode ? `<div class="card-badge">${a.current_episode}</div>` : ''}
        ${a.status ? `<div class="card-score donghua-tag">${a.status}</div>` : ''}
      </div>
      <div class="card-body">
        <div class="card-name">${esc(a.title)}</div>
        <div class="card-sub">
          <span class="donghua-type-badge">🐉 ${a.type || 'Donghua'}</span>
          ${a.sub ? `<span>• ${a.sub}</span>` : ''}
        </div>
      </div>
    </div>`;
  }).join('');
}

// ─── Donghua Home ───────────────────────────────────────────────────────────
async function renderDonghuaHome() {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="hero"><div style="width:100%;height:100%" class="skel"></div></div>
    <div class="container"><div class="section"><div class="section-head"><h2 class="section-title">🐉 Donghua Terbaru <span class="section-bar donghua-bar"></span></h2></div><div class="grid">${skelCards(12)}</div></div></div>`;
  try {
    const d = await api('/donghua/home');
    const latest = d.latest_release || [];
    const completed = d.completed_donghua || [];
    const heroItems = latest.slice(0, 5);

    m.innerHTML = `
      <div class="hero" id="hero">
        ${heroItems.map((a, i) => {
          // Extract series slug from episode slug (e.g. "title-episode-17-subtitle-indonesia" -> "title")
          const detailSlug = a.slug.replace(/-episode-\d+.*$/, '');
          return `
          <div class="hero-slide ${i === 0 ? 'active' : ''}">
            <img src="${a.poster}" alt="${esc(a.title)}" loading="lazy">
            <div class="hero-gradient"></div>
            <div class="hero-body">
              <div class="hero-label donghua-hero-label">🐉 Donghua Terbaru</div>
              <h2 class="hero-title">${esc(a.title)}</h2>
              <div class="hero-meta">
                <span>📺 ${a.current_episode || '?'}</span>
                <span>🏷️ ${a.type || 'Donghua'}</span>
              </div>
              <div class="hero-btns">
                <button class="btn btn-donghua" onclick="go('donghuaWatch',{slug:'${a.slug}',detailSlug:'${detailSlug}'})">▶ Tonton</button>
                <button class="btn btn-ghost" onclick="go('donghuaDetail',{slug:'${detailSlug}'})">ℹ Detail</button>
              </div>
            </div>
          </div>`;
        }).join('')}
        <div class="hero-dots">
          ${heroItems.map((_, i) => `<div class="hero-dot ${i === 0 ? 'active' : ''}" onclick="heroGo(${i})"></div>`).join('')}
        </div>
      </div>
      <div class="container">
        <div class="section">
          <div class="section-head">
            <h2 class="section-title">🆕 Donghua Terbaru <span class="section-bar donghua-bar"></span></h2>
            <a class="section-more" href="#" onclick="go('recent');return false;">Lihat Semua →</a>
          </div>
          <div class="grid">${donghuaCards(latest)}</div>
        </div>
        ${completed.length ? `
        <div class="section">
          <div class="section-head">
            <h2 class="section-title">✅ Completed Donghua <span class="section-bar donghua-bar"></span></h2>
            <a class="section-more" href="#" onclick="go('completed');return false;">Lihat Semua →</a>
          </div>
          <div class="grid">${donghuaCards(completed.slice(0, 20))}</div>
        </div>` : ''}
      </div>`;
    startHero(heroItems.length);
    applyDelay();
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat donghua.</p><button class="btn btn-donghua" style="margin-top:14px" onclick="go('home')">🔄 Coba Lagi</button></div></div>`;
  }
}

// ─── Donghua Listing ────────────────────────────────────────────────────────
let donghuaListing = { endpoint: '', page: 1, loading: false };

async function renderDonghuaListing(endpoint, title) {
  const m = document.getElementById('main');
  donghuaListing = { endpoint, page: 1, loading: true };
  m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><div class="section-head"><h2 class="section-title">${title} <span class="section-bar donghua-bar"></span></h2></div><div class="grid" id="donghuaListGrid">${skelCards(18)}</div></div>`;
  try {
    const d = await api(`/donghua/${endpoint}?page=1`);
    const list = d.ongoing_donghua || d.latest_donghua || d.completed_donghua || d.data || [];
    donghuaListing.loading = false;
    m.innerHTML = `
      <div class="container page-fade" style="padding-top:28px">
        <button class="back-btn" onclick="go('home')">← Kembali</button>
        <div class="section-head"><h2 class="section-title">${title} <span class="section-bar donghua-bar"></span></h2></div>
        <div class="grid" id="donghuaListGrid">${donghuaCards(list)}</div>
        ${list.length > 0 ? `<div class="load-more-wrap" style="text-align:center;margin-top:30px;padding-bottom:30px;"><button class="btn btn-donghua" id="donghuaLoadMoreBtn" onclick="loadMoreDonghua()">⬇ Muat Lebih Banyak</button></div>` : ''}
      </div>`;
    applyDelay();
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat.</p></div></div>`;
  }
}

async function loadMoreDonghua() {
  if (donghuaListing.loading) return;
  donghuaListing.loading = true;
  const btn = document.getElementById('donghuaLoadMoreBtn');
  if (btn) btn.innerHTML = 'Memuat...';
  donghuaListing.page += 1;
  try {
    const d = await api(`/donghua/${donghuaListing.endpoint}?page=${donghuaListing.page}`);
    const list = d.ongoing_donghua || d.latest_donghua || d.completed_donghua || d.data || [];
    if (list.length > 0) {
      const grid = document.getElementById('donghuaListGrid');
      grid.insertAdjacentHTML('beforeend', donghuaCards(list));
      applyDelay();
      if (btn) btn.innerHTML = '⬇ Muat Lebih Banyak';
    } else {
      if (btn) btn.outerHTML = '<p style="color:var(--text-300);">Tidak ada lagi donghua.</p>';
    }
  } catch (e) {
    if (btn) btn.innerHTML = 'Gagal, Coba Lagi';
    donghuaListing.page -= 1;
  }
  donghuaListing.loading = false;
}

// ─── Donghua Detail ─────────────────────────────────────────────────────────
async function renderDonghuaDetail(slug) {
  const m = document.getElementById('main');
  S.animeId = 'donghua-' + slug;
  m.innerHTML = `<div class="detail-banner skel" style="height:400px"></div><div class="container detail-body" style="margin-top:-180px;position:relative;z-index:2"><div class="detail-top"><div class="detail-poster skel" style="width:220px;height:330px"></div><div class="detail-info" style="flex:1"><div class="skel" style="height:28px;width:60%;margin-bottom:8px;border-radius:8px"></div><div class="skel" style="height:80px;width:100%;border-radius:8px"></div></div></div></div>`;
  try {
    const d = await api(`/donghua/detail/${slug}`);
    const [rat, com] = await Promise.all([api(`/ratings/${S.animeId}`), api(`/comments/${S.animeId}`)]);
    buildDonghuaDetail(d, slug, rat.data, com.data);
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><button class="back-btn" onclick="go('home')">← Kembali</button><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat detail donghua.</p></div></div>`;
  }
}

function buildDonghuaDetail(a, slug, rat, com) {
  const m = document.getElementById('main');
  const isBm = S.bookmarks.some(b => b.animeId === S.animeId);
  const title = a.title || 'Donghua';
  const epList = a.episodes_list || [];
  const firstEp = epList.length ? epList[epList.length - 1] : null;

  m.innerHTML = `
    <div class="page-fade">
      <div class="detail-banner"><img src="${a.poster}" alt="${esc(title)}"><div class="detail-banner-gradient"></div></div>
      <div class="container detail-body">
        <button class="back-btn" onclick="go('home')">← Kembali</button>
        <div class="detail-top">
          <div class="detail-poster"><img src="${a.poster}" alt="${esc(title)}"></div>
          <div class="detail-info">
            <h1 class="detail-title">${esc(title)}</h1>
            ${a.alter_title ? `<p class="detail-jp">${esc(a.alter_title)}</p>` : ''}
            <div class="detail-genres">${(a.genres||[]).map(g=>`<span class="genre-chip donghua-chip" onclick="event.stopPropagation();go('genreDetail',{id:'${g.slug}',title:'${esc(g.name)}'})">${g.name}</span>`).join('')}</div>
            <div class="detail-stats">
              ${a.rating ? `<div class="stat-box"><div class="stat-label">Rating</div><div class="stat-value">⭐ ${a.rating}</div></div>` : ''}
              ${a.type ? `<div class="stat-box"><div class="stat-label">Type</div><div class="stat-value">${a.type}</div></div>` : ''}
              ${a.status ? `<div class="stat-box"><div class="stat-label">Status</div><div class="stat-value">${a.status}</div></div>` : ''}
              ${a.duration ? `<div class="stat-box"><div class="stat-label">Durasi</div><div class="stat-value">${a.duration}</div></div>` : ''}
              ${a.studio ? `<div class="stat-box"><div class="stat-label">Studio</div><div class="stat-value">${a.studio}</div></div>` : ''}
              ${a.episodes_count ? `<div class="stat-box"><div class="stat-label">Episodes</div><div class="stat-value">${a.episodes_count}</div></div>` : ''}
              ${a.country ? `<div class="stat-box"><div class="stat-label">Country</div><div class="stat-value">${a.country}</div></div>` : ''}
              ${a.season ? `<div class="stat-box"><div class="stat-label">Season</div><div class="stat-value">${a.season}</div></div>` : ''}
            </div>
            <div class="detail-btns">
              ${firstEp ? `<button class="btn btn-donghua" onclick="go('donghuaWatch',{slug:'${firstEp.slug}',detailSlug:'${slug}'})">▶ Tonton EP 1</button>` : ''}
              <button class="btn btn-ghost" id="bmToggle" onclick="toggleBm('${S.animeId}','${esc(title)}','${a.poster}')">${isBm ? '❤️ Tersimpan' : '🤍 Bookmark'}</button>
            </div>
          </div>
        </div>

        ${a.synopsis ? `<div class="detail-synopsis"><h3>📖 Sinopsis</h3><p>${a.synopsis}</p></div>` : ''}

        ${epList.length ? `
        <div class="ep-section">
          <h3>📋 Episode (${epList.length})</h3>
          <div class="ep-list donghua-ep-list">
            ${epList.map(ep => {
              const epNumStr = ep.episode || '';
              // For donghua, episode strings vary a lot. Try to extract just the number after "Episode"
              const epMatch = epNumStr.match(/Episode\s*(\d+)/i);
              const num = epMatch ? epMatch[1] : '?';
              return `<div class="ep-item" onclick="go('donghuaWatch',{slug:'${ep.slug}',detailSlug:'${slug}'})">
                <div style="display:flex;align-items:center">
                  <div class="ep-num">${num}</div>
                  <div class="ep-name">${esc(ep.episode)}</div>
                </div>
                <span class="ep-arrow">→</span>
              </div>`;
            }).join('')}
          </div>
        </div>` : ''}

        <!-- Rating -->
        <div class="rating-box">
          <h3>⭐ Rating</h3>
          <div class="rating-display">
            <div class="rating-num" id="rAvg">${rat.average || 0}</div>
            <div>
              <div class="stars-row" id="rStars">${starsHtml(rat.average||0)}</div>
              <div class="rating-label" id="rCount">${rat.count||0} rating</div>
            </div>
          </div>
          <p style="font-size:0.85rem;color:var(--text-300);margin-bottom:6px">Beri rating:</p>
          <div class="stars-input" id="starsIn">
            ${[1,2,3,4,5].map(n=>`<span class="star-btn" data-r="${n}" onclick="pickStar(${n})" onmouseenter="hoverStar(${n})" onmouseleave="unhoverStar()">☆</span>`).join('')}
          </div>
          <button class="btn btn-donghua" onclick="sendRating()" style="margin-top:4px">Kirim Rating</button>
        </div>

        <!-- Comments -->
        <div class="comments">
          <h3>💬 Komentar</h3>
          <div class="comment-form">
            <input type="text" id="commentUsername" placeholder="Nama kamu..." maxlength="30" value="${esc(localStorage.getItem('hk-user')||'')}">
            <textarea id="commentText" placeholder="Tulis komentar..." maxlength="500"></textarea>
            <button class="btn btn-donghua" onclick="sendComment()">📨 Kirim</button>
          </div>
          <div class="comment-list" id="comList">${renderComments(com)}</div>
        </div>
      </div>
    </div>`;
}

// ─── Donghua Watch ──────────────────────────────────────────────────────────
async function renderDonghuaWatch(epSlug, detailSlug) {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container" style="padding-top:20px"><div class="skel" style="height:24px;width:40%;margin-bottom:16px;border-radius:8px"></div><div class="player-box skel"></div></div>`;
  try {
    const d = await api(`/donghua/episode/${epSlug}`);
    buildDonghuaWatch(d, detailSlug);
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><button class="back-btn" onclick="go('donghuaDetail',{slug:'${detailSlug}'})">← Kembali</button><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat episode.</p></div></div>`;
  }
}

function buildDonghuaWatch(ep, detailSlug) {
  const m = document.getElementById('main');
  const streaming = ep.streaming || {};
  const servers = streaming.servers || [];
  const mainUrl = streaming.main_url?.url || (servers.length ? servers[0].url : '');
  const nav = ep.navigation || {};

  m.innerHTML = `
    <div class="container page-fade" style="padding-top:20px">
      <button class="back-btn" onclick="go('donghuaDetail',{slug:'${detailSlug}'})">← Kembali</button>
      <h2 style="font-family:'Sora',sans-serif;font-size:1.3rem;font-weight:700;margin-bottom:16px">${esc(ep.episode)}</h2>
      <div class="player-box" id="playerBox">
        ${mainUrl ? `<iframe src="${mainUrl}" allowfullscreen allow="autoplay; encrypted-media" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>` : `<div class="empty-box" style="height:100%;display:flex;align-items:center;justify-content:center"><p>Pilih server</p></div>`}
      </div>
      <div class="player-bar">
        <div style="display:flex;flex-direction:column;gap:10px">
          ${servers.length ? `
            <div class="server-group" id="srvGroup">
              <label>Server:</label>
              ${servers.map((s, i) => `<button class="srv-btn ${i === 0 ? 'active' : ''}" onclick="pickDonghuaServer('${encodeURIComponent(s.url)}',this)">${esc(s.name)}</button>`).join('')}
            </div>
          ` : ''}
        </div>
        <div class="ep-nav">
          ${nav.previous_episode ? `<button class="btn btn-ghost" onclick="go('donghuaWatch',{slug:'${nav.previous_episode.slug}',detailSlug:'${detailSlug}'})">⬅ Prev</button>` : ''}
          ${nav.next_episode ? `<button class="btn btn-donghua" onclick="go('donghuaWatch',{slug:'${nav.next_episode.slug}',detailSlug:'${detailSlug}'})">Next ➡</button>` : ''}
        </div>
      </div>
    </div>`;
}

function pickDonghuaServer(encodedUrl, btn) {
  const url = decodeURIComponent(encodedUrl);
  document.querySelectorAll('.srv-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.getElementById('playerBox').innerHTML = `<iframe src="${url}" allowfullscreen allow="autoplay; encrypted-media" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>`;
}

// ─── Donghua Search ─────────────────────────────────────────────────────────
async function renderDonghuaSearch(q) {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><p style="color:var(--text-300);margin-bottom:16px">Mencari: <strong style="color:var(--donghua-accent)">"${esc(q)}"</strong></p><div class="grid">${skelCards(8)}</div></div>`;
  try {
    const d = await api(`/donghua/search?q=${encodeURIComponent(q)}`);
    const list = d.data || [];
    m.innerHTML = `
      <div class="container page-fade" style="padding-top:28px">
        <button class="back-btn" onclick="go('home')">← Kembali</button>
        <p style="color:var(--text-300);margin-bottom:20px">Hasil: <strong style="color:var(--donghua-accent)">"${esc(q)}"</strong> — ${list.length} ditemukan</p>
        ${list.length ? `<div class="grid">${donghuaCards(list)}</div>` : `<div class="empty-box"><div class="empty-icon">🔍</div><p>Tidak ditemukan.</p></div>`}
      </div>`;
    applyDelay();
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal mencari.</p></div></div>`;
  }
}

// ─── Donghua Genres ──────────────────────────────────────────────────────────
async function renderDonghuaGenres() {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><div class="section-head"><h2 class="section-title">📂 Genre Donghua <span class="section-bar donghua-bar"></span></h2></div><div class="skel" style="height:300px;border-radius:12px"></div></div>`;
  try {
    const d = await api('/donghua/genres');
    const list = d.data || [];
    // Filter only actual genres (exclude studios and years)
    const genres = list.filter(g => !(/^\d{4}$/.test(g.name)) && !(/spring|summer|winter|fall/i.test(g.name)));
    m.innerHTML = `
      <div class="container page-fade" style="padding-top:28px">
        <button class="back-btn" onclick="go('home')">← Kembali</button>
        <div class="section-head"><h2 class="section-title">📂 Genre Donghua <span class="section-bar donghua-bar"></span></h2></div>
        <div class="genre-grid">
          ${genres.slice(0, 50).map((g, i) => `
            <div class="genre-card donghua-genre" style="animation-delay:${(i%15)*0.03}s" onclick="go('genreDetail', {id: '${g.slug}', title: '${esc(g.name)}'})">
              ${g.name}
            </div>
          `).join('')}
        </div>
      </div>`;
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><button class="back-btn" onclick="go('home')">← Kembali</button><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat genre donghua.</p></div></div>`;
  }
}

// ─── Donghua Schedule ───────────────────────────────────────────────────────
async function renderDonghuaSchedule() {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><div class="section-head"><h2 class="section-title">📅 Jadwal Donghua <span class="section-bar donghua-bar"></span></h2></div><div class="schedule-grid">${Array(7).fill('').map(()=>`<div class="skel-card"><div class="skel" style="height:40px"></div><div style="padding:10px"><div class="skel" style="height:44px;margin-bottom:6px;border-radius:6px"></div><div class="skel" style="height:44px;margin-bottom:6px;border-radius:6px"></div></div></div>`).join('')}</div></div>`;

  try {
    const d = await api('/donghua/schedule');
    const schedule = d.data || d.schedule || [];
    const dayMap = { Monday:'Senin', Tuesday:'Selasa', Wednesday:'Rabu', Thursday:'Kamis', Friday:'Jumat', Saturday:'Sabtu', Sunday:'Minggu' };
    const todayIdx = new Date().getDay();
    const todayEn = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][todayIdx];

    m.innerHTML = `
      <div class="container page-fade" style="padding-top:28px">
        <button class="back-btn" onclick="go('home')">← Kembali</button>
        <div class="section-head"><h2 class="section-title">📅 Jadwal Donghua <span class="section-bar donghua-bar"></span></h2></div>
        <div class="schedule-grid">
          ${schedule.map(dayData => `
            <div class="sched-card">
              <div class="sched-day donghua-sched-day ${dayData.day === todayEn ? 'donghua-today' : ''}">${dayData.day === todayEn ? '📌 ' : ''}${dayMap[dayData.day] || dayData.day}</div>
              <div class="sched-list">
                ${(dayData.donghua_list||[]).map(a => {
                  const isEpisode = /-episode-\d+/.test(a.slug);
                  const detailSlug = isEpisode ? a.slug.replace(/-episode-\d+.*$/, '') : a.slug;
                  const onclick = isEpisode ? `go('donghuaWatch',{slug:'${a.slug}',detailSlug:'${detailSlug}'})` : `go('donghuaDetail',{slug:'${a.slug}'})`;
                  return `
                  <div class="sched-item" onclick="${onclick}">
                    <img src="${a.poster}" alt="${esc(a.title)}" loading="lazy">
                    <div class="sched-name" style="transition: color var(--dur-fast) var(--ease)" onmouseover="this.style.color='var(--donghua-accent-bright)'" onmouseout="this.style.color=''">
                      ${esc(a.title)}
                      <div style="color:var(--text-400);font-size:0.7rem;font-weight:400;margin-top:2px;">${a.release_time || ''}</div>
                    </div>
                  </div>
                `}).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
    applyDelay();
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat jadwal donghua.</p></div></div>`;
  }
}
