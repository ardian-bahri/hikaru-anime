/* ═══════════════════════════════════════════════════════════════════════════
   Router with Navigation History
   ═══════════════════════════════════════════════════════════════════════════ */

const navHistory = [];

function go(page, p = {}, addToHistory = true) {
  // Push current state to history before navigating (skip if goBack called)
  if (addToHistory && S.page) {
    navHistory.push({ page: S.page, params: S._lastParams || {} });
  }

  S.page = page;
  S._lastParams = p;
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

  // Update browser history
  const stateUrl = `#${page}${p.id ? '/' + p.id : ''}${p.slug ? '/' + p.slug : ''}`;
  if (addToHistory) {
    history.pushState({ page, params: p }, '', stateUrl);
  }
}

function goBack() {
  if (navHistory.length > 0) {
    const prev = navHistory.pop();
    go(prev.page, prev.params, false);
  } else {
    go('home', {}, false);
  }
}

// Handle browser back/forward buttons
window.addEventListener('popstate', (e) => {
  if (e.state && e.state.page) {
    // Pop from our history too if present
    if (navHistory.length > 0) {
      navHistory.pop();
    }
    go(e.state.page, e.state.params || {}, false);
  }
});
