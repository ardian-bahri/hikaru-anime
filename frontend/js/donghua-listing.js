/* ═══════════════════════════════════════════════════════════════════════════
   Donghua Listing & Search
   ═══════════════════════════════════════════════════════════════════════════ */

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
        <button class="back-btn" onclick="goBack()">← Kembali</button>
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

async function renderDonghuaSearch(q) {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><p style="color:var(--text-300);margin-bottom:16px">Mencari: <strong style="color:var(--donghua-accent)">"${esc(q)}"</strong></p><div class="grid">${skelCards(8)}</div></div>`;
  try {
    const d = await api(`/donghua/search?q=${encodeURIComponent(q)}`);
    const list = d.data || [];
    m.innerHTML = `
      <div class="container page-fade" style="padding-top:28px">
        <button class="back-btn" onclick="goBack()">← Kembali</button>
        <p style="color:var(--text-300);margin-bottom:20px">Hasil: <strong style="color:var(--donghua-accent)">"${esc(q)}"</strong> — ${list.length} ditemukan</p>
        ${list.length ? `<div class="grid">${donghuaCards(list)}</div>` : `<div class="empty-box"><div class="empty-icon">🔍</div><p>Tidak ditemukan.</p></div>`}
      </div>`;
    applyDelay();
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal mencari.</p></div></div>`;
  }
}
