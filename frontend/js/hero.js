/* ═══════════════════════════════════════════════════════════════════════════
   Hero Slideshow Logic
   ═══════════════════════════════════════════════════════════════════════════ */

function startHero(count) {
  if (S.heroTimer) clearInterval(S.heroTimer);
  S.heroIdx = 0;
  S.heroTimer = setInterval(() => { S.heroIdx = (S.heroIdx + 1) % count; updateHero(); }, HERO_MS);
}

function heroGo(i) {
  S.heroIdx = i;
  updateHero();
  if (S.heroTimer) clearInterval(S.heroTimer);
  const slides = document.querySelectorAll('.hero-slide');
  S.heroTimer = setInterval(() => { S.heroIdx = (S.heroIdx + 1) % slides.length; updateHero(); }, HERO_MS);
}

function updateHero() {
  document.querySelectorAll('.hero-slide').forEach((s, i) => s.classList.toggle('active', i === S.heroIdx));
  document.querySelectorAll('.hero-dot').forEach((d, i) => d.classList.toggle('active', i === S.heroIdx));
}
