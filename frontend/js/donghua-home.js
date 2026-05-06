/* ═══════════════════════════════════════════════════════════════════════════
   Donghua Home & Card Helper
   ═══════════════════════════════════════════════════════════════════════════ */

function donghuaCards(list) {
  return list.map((a, i) => {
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
