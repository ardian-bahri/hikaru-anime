/* ═══════════════════════════════════════════════════════════════════════════
   Anime Listing Pages (Recent, Ongoing, Popular, Movies, Completed)
   ═══════════════════════════════════════════════════════════════════════════ */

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
        <button class="back-btn" onclick="goBack()">← Kembali</button>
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

/* ─── Search Results ─────────────────────────────────────────────────────── */
async function renderSearch(q) {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><p style="color:var(--text-300);margin-bottom:16px">Mencari: <strong style="color:var(--accent-bright)">"${esc(q)}"</strong></p><div class="grid">${skelCards(8)}</div></div>`;

  try {
    const d = (await api(`/search?q=${encodeURIComponent(q)}`)).data;
    const list = d.animeList || [];
    m.innerHTML = `
      <div class="container page-fade" style="padding-top:28px">
        <button class="back-btn" onclick="goBack()">← Kembali</button>
        <p style="color:var(--text-300);margin-bottom:20px">Hasil: <strong style="color:var(--accent-bright)">"${esc(q)}"</strong> — ${list.length} ditemukan</p>
        ${list.length ? `<div class="grid">${cards(list)}</div>` : `<div class="empty-box"><div class="empty-icon">🔍</div><p>Tidak ditemukan.</p></div>`}
      </div>`;
    applyDelay();
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal mencari.</p></div></div>`;
  }
}
