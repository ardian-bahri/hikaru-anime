/* ═══════════════════════════════════════════════════════════════════════════
   Donghua Detail & Watch
   ═══════════════════════════════════════════════════════════════════════════ */

async function renderDonghuaDetail(slug) {
  const m = document.getElementById('main');
  S.animeId = 'donghua-' + slug;
  m.innerHTML = `<div class="detail-banner skel" style="height:400px"></div><div class="container detail-body" style="margin-top:-180px;position:relative;z-index:2"><div class="detail-top"><div class="detail-poster skel" style="width:220px;height:330px"></div><div class="detail-info" style="flex:1"><div class="skel" style="height:28px;width:60%;margin-bottom:8px;border-radius:8px"></div><div class="skel" style="height:80px;width:100%;border-radius:8px"></div></div></div></div>`;
  try {
    const d = await api(`/donghua/detail/${slug}`);
    const [rat, com] = await Promise.all([api(`/ratings/${S.animeId}`), api(`/comments/${S.animeId}`)]);
    buildDonghuaDetail(d, slug, rat.data, com.data);
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><button class="back-btn" onclick="goBack()">← Kembali</button><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat detail donghua.</p></div></div>`;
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
        <button class="back-btn" onclick="goBack()">← Kembali</button>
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

/* ─── Donghua Watch ──────────────────────────────────────────────────────── */
async function renderDonghuaWatch(epSlug, detailSlug) {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container" style="padding-top:20px"><div class="skel" style="height:24px;width:40%;margin-bottom:16px;border-radius:8px"></div><div class="player-box skel"></div></div>`;
  try {
    const d = await api(`/donghua/episode/${epSlug}`);
    buildDonghuaWatch(d, detailSlug);
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><button class="back-btn" onclick="goBack()">← Kembali</button><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat episode.</p></div></div>`;
  }
}

function buildDonghuaWatch(ep, detailSlug) {
  const m = document.getElementById('main');
  const streaming = ep.streaming || {};
  const servers = streaming.servers || [];
  const savedDonghuaServer = localStorage.getItem('hk-pref-donghua-server');
  // Find preferred server index
  let autoIdx = 0;
  if (savedDonghuaServer && servers.length) {
    const found = servers.findIndex(s => s.name === savedDonghuaServer);
    if (found > -1) autoIdx = found;
  }
  const mainUrl = servers.length ? servers[autoIdx].url : (streaming.main_url?.url || '');
  const nav = ep.navigation || {};

  m.innerHTML = `
    <div class="container page-fade" style="padding-top:20px">
      <button class="back-btn" onclick="goBack()">← Kembali</button>
      <h2 style="font-family:'Sora',sans-serif;font-size:1.3rem;font-weight:700;margin-bottom:16px">${esc(ep.episode)}</h2>
      <div class="player-box" id="playerBox">
        ${mainUrl ? `<iframe src="${mainUrl}" allowfullscreen allow="autoplay; encrypted-media" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>` : `<div class="empty-box" style="height:100%;display:flex;align-items:center;justify-content:center"><p>Pilih server</p></div>`}
      </div>
      <div class="player-bar">
        <div style="display:flex;flex-direction:column;gap:10px">
          ${servers.length ? `
            <div class="server-group" id="srvGroup">
              <label>Server:</label>
              ${servers.map((s, i) => `<button class="srv-btn ${i === autoIdx ? 'active' : ''}" onclick="pickDonghuaServer('${encodeURIComponent(s.url)}',this)">${esc(s.name)}</button>`).join('')}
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
  if (btn) {
    btn.classList.add('active');
    // Save donghua server preference
    localStorage.setItem('hk-pref-donghua-server', btn.textContent.trim());
  }
  document.getElementById('playerBox').innerHTML = `<iframe src="${url}" allowfullscreen allow="autoplay; encrypted-media" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>`;
}
