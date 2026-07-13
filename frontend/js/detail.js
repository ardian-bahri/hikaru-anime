/* ═══════════════════════════════════════════════════════════════════════════
   Anime Detail, Watch, Rating, Comments & Bookmarks
   ═══════════════════════════════════════════════════════════════════════════ */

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
    m.innerHTML = `<div class="container" style="padding-top:40px"><button class="back-btn" onclick="goBack()">← Kembali</button><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat detail.</p></div></div>`;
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
        <button class="back-btn" onclick="goBack()">← Kembali</button>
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

/* ─── Star Interaction ───────────────────────────────────────────────────── */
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

/* ─── Comments ───────────────────────────────────────────────────────────── */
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

/* ─── Watch ──────────────────────────────────────────────────────────────── */
async function renderWatch(epId, animeId) {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container" style="padding-top:20px"><div class="skel" style="height:24px;width:40%;margin-bottom:16px;border-radius:8px"></div><div class="player-box skel"></div></div>`;

  try {
    const d = (await api(`/episode/${epId}`)).data;
    buildWatch(d, animeId);
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><button class="back-btn" onclick="goBack()">← Kembali</button><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat episode.</p></div></div>`;
  }
}

function buildWatch(ep, animeId) {
  const m = document.getElementById('main');
  const qs = ep.server?.qualities?.filter(q => q.serverList?.length > 0) || [];
  const url = ep.defaultStreamingUrl || '';

  m.innerHTML = `
    <div class="container page-fade" style="padding-top:20px">
      <button class="back-btn" onclick="goBack()">← Kembali</button>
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

  // ── Auto-select saved quality & server preference ──
  if (qs.length) {
    const savedQuality = localStorage.getItem('hk-pref-quality');
    const savedServer = localStorage.getItem('hk-pref-server');
    let qIdx = 0;
    if (savedQuality) {
      const found = qs.findIndex(q => q.title === savedQuality);
      if (found > -1) qIdx = found;
    }
    // Activate the preferred quality tab
    document.querySelectorAll('#qTabs .q-tab').forEach((t, j) => t.classList.toggle('active', j === qIdx));
    // Render its server list
    const sg = document.getElementById('srvGroup');
    const srvs = qs[qIdx].serverList;
    sg.innerHTML = `<label>Server:</label>${srvs.map((s, j) => `<button class="srv-btn" onclick="pickServer('${s.serverId}',this)">${s.title}</button>`).join('')}`;
    // Pick the preferred server (or fall back to the first)
    let srvIdx = 0;
    if (savedServer) {
      const found = srvs.findIndex(s => s.title === savedServer);
      if (found > -1) srvIdx = found;
    }
    const srvBtns = sg.querySelectorAll('.srv-btn');
    if (srvBtns[srvIdx]) {
      srvBtns[srvIdx].classList.add('active');
      pickServer(srvs[srvIdx].serverId, srvBtns[srvIdx]);
    }
  }
}

function pickQuality(i) {
  const qs = window._wq || [];
  if (!qs[i]) return;
  // Save quality preference
  localStorage.setItem('hk-pref-quality', qs[i].title);
  document.querySelectorAll('#qTabs .q-tab').forEach((t, j) => t.classList.toggle('active', j === i));
  const sg = document.getElementById('srvGroup');
  const srvs = qs[i].serverList;
  // Check if there's a saved server preference to auto-select
  const savedServer = localStorage.getItem('hk-pref-server');
  let autoIdx = 0;
  if (savedServer) {
    const found = srvs.findIndex(s => s.title === savedServer);
    if (found > -1) autoIdx = found;
  }
  sg.innerHTML = `<label>Server:</label>${srvs.map((s, j) => `<button class="srv-btn ${j===autoIdx?'active':''}" onclick="pickServer('${s.serverId}',this)">${s.title}</button>`).join('')}`;
  if (srvs.length) pickServer(srvs[autoIdx].serverId, sg.querySelectorAll('.srv-btn')[autoIdx]);
}

async function pickServer(id, btn) {
  document.querySelectorAll('.srv-btn').forEach(b => b.classList.remove('active'));
  if (btn) {
    btn.classList.add('active');
    // Save server preference by its display name
    localStorage.setItem('hk-pref-server', btn.textContent.trim());
  }
  try {
    const d = (await api(`/server/${id}`)).data;
    if (d?.url) {
      document.getElementById('playerBox').innerHTML = `<iframe src="${d.url}" allowfullscreen allow="autoplay; encrypted-media" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>`;
    }
  } catch (e) { toast('Server gagal. Coba lain.', 'err'); }
}

/* ─── Bookmarks ──────────────────────────────────────────────────────────── */
function renderBookmarks() {
  const m = document.getElementById('main');
  if (!S.bookmarks.length) {
    m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><button class="back-btn" onclick="goBack()">← Kembali</button><div class="section-head"><h2 class="section-title">🔖 Bookmark <span class="section-bar"></span></h2></div><div class="empty-box"><div class="empty-icon">📚</div><h3>Belum ada bookmark</h3><p>Simpan anime dari halaman detail.</p><button class="btn btn-accent" style="margin-top:14px" onclick="go('home')">🏠 Jelajahi</button></div></div>`;
    return;
  }
  m.innerHTML = `
    <div class="container page-fade" style="padding-top:28px">
      <button class="back-btn" onclick="goBack()">← Kembali</button>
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
