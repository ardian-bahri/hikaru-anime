/* ═══════════════════════════════════════════════════════════════════════════
   Donghua Genres
   ═══════════════════════════════════════════════════════════════════════════ */

async function renderDonghuaGenres() {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><div class="section-head"><h2 class="section-title">📂 Genre Donghua <span class="section-bar donghua-bar"></span></h2></div><div class="skel" style="height:300px;border-radius:12px"></div></div>`;
  try {
    const d = await api('/donghua/genres');
    const list = d.data || [];
    const genres = list.filter(g => !(/^\d{4}$/.test(g.name)) && !(/spring|summer|winter|fall/i.test(g.name)));
    m.innerHTML = `
      <div class="container page-fade" style="padding-top:28px">
        <button class="back-btn" onclick="goBack()">← Kembali</button>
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
    m.innerHTML = `<div class="container" style="padding-top:40px"><button class="back-btn" onclick="goBack()">← Kembali</button><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat genre donghua.</p></div></div>`;
  }
}
