/* ═══════════════════════════════════════════════════════════════════════════
   Home Page & Card Helpers
   ═══════════════════════════════════════════════════════════════════════════ */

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
    const heroItems = recent.slice(0, 5);

    m.innerHTML = `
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
        <div class="section">
          <div class="section-head">
            <h2 class="section-title">🆕 Anime Terbaru <span class="section-bar"></span></h2>
            <a class="section-more" href="#" onclick="go('recent');return false;">Lihat Semua →</a>
          </div>
          <div class="grid">${cards(recent)}</div>
        </div>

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
