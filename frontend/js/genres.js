/* ═══════════════════════════════════════════════════════════════════════════
   Anime Genres
   ═══════════════════════════════════════════════════════════════════════════ */

async function renderGenres() {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><div class="section-head"><h2 class="section-title">📂 Daftar Genre <span class="section-bar"></span></h2></div><div class="skel" style="height:300px;border-radius:12px"></div></div>`;

  try {
    const d = (await api('/genres')).data;
    const list = d.genreList || d || [];
    m.innerHTML = `
      <div class="container page-fade" style="padding-top:28px">
        <button class="back-btn" onclick="goBack()">← Kembali</button>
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
    m.innerHTML = `<div class="container" style="padding-top:40px"><button class="back-btn" onclick="goBack()">← Kembali</button><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat genre.</p></div></div>`;
  }
}
