/* ═══════════════════════════════════════════════════════════════════════════
   App State & Constants
   ═══════════════════════════════════════════════════════════════════════════ */

const API = '/api';
const HERO_MS = 6000;

const S = {
  page: 'home',
  mode: localStorage.getItem('hk-mode') || 'anime',
  heroIdx: 0,
  heroTimer: null,
  animeId: null,
  rating: 0,
  bookmarks: JSON.parse(localStorage.getItem('hk-bm') || '[]'),
};
