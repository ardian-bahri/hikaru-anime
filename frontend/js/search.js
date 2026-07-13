/* ═══════════════════════════════════════════════════════════════════════════
   Search & Suggestions
   ═══════════════════════════════════════════════════════════════════════════ */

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
          <a href="#donghuaDetail/${a.slug}" class="search-sugg-item" onclick="event.preventDefault(); S_hideSearch(); go('donghuaDetail',{slug:'${a.slug}'})">
            <img src="${a.poster}" class="search-sugg-img" alt="${esc(a.title)}">
            <div class="search-sugg-title">${esc(a.title)}</div>
            <span class="search-sugg-badge donghua">Donghua</span>
          </a>
        `).join('');
      }
    } else {
      const d = (await api(`/search?q=${encodeURIComponent(q)}`)).data;
      const list = d.animeList?.slice(0, 5) || [];
      if (!list.length) {
        container.innerHTML = '<div style="padding:10px 14px;color:var(--text-400);font-size:0.85rem">Tidak ditemukan</div>';
      } else {
        container.innerHTML = list.map(a => `
          <a href="#detail/${a.animeId}" class="search-sugg-item" onclick="event.preventDefault(); S_hideSearch(); go('detail',{id:'${a.animeId}'})">
            <img src="${a.poster}" class="search-sugg-img" alt="${esc(a.title)}">
            <div class="search-sugg-title">${esc(a.title)}</div>
          </a>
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
