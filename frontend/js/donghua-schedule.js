/* ═══════════════════════════════════════════════════════════════════════════
   Donghua Schedule
   ═══════════════════════════════════════════════════════════════════════════ */

async function renderDonghuaSchedule() {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><div class="section-head"><h2 class="section-title">📅 Jadwal Donghua <span class="section-bar donghua-bar"></span></h2></div><div class="schedule-grid">${Array(7).fill('').map(()=>`<div class="skel-card"><div class="skel" style="height:40px"></div><div style="padding:10px"><div class="skel" style="height:44px;margin-bottom:6px;border-radius:6px"></div><div class="skel" style="height:44px;margin-bottom:6px;border-radius:6px"></div></div></div>`).join('')}</div></div>`;

  try {
    const d = await api('/donghua/schedule');
    const schedule = d.data || d.schedule || [];
    const dayMap = { Monday:'Senin', Tuesday:'Selasa', Wednesday:'Rabu', Thursday:'Kamis', Friday:'Jumat', Saturday:'Sabtu', Sunday:'Minggu' };
    const todayIdx = new Date().getDay();
    const todayEn = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][todayIdx];

    m.innerHTML = `
      <div class="container page-fade" style="padding-top:28px">
        <button class="back-btn" onclick="goBack()">← Kembali</button>
        <div class="section-head"><h2 class="section-title">📅 Jadwal Donghua <span class="section-bar donghua-bar"></span></h2></div>
        <div class="schedule-grid">
          ${schedule.map(dayData => `
            <div class="sched-card">
              <div class="sched-day donghua-sched-day ${dayData.day === todayEn ? 'donghua-today' : ''}">${dayData.day === todayEn ? '📌 ' : ''}${dayMap[dayData.day] || dayData.day}</div>
              <div class="sched-list">
                ${(dayData.donghua_list||[]).map(a => {
                  const isEpisode = /-episode-\d+/.test(a.slug);
                  const detailSlug = isEpisode ? a.slug.replace(/-episode-\d+.*$/, '') : a.slug;
                  const onclick = isEpisode ? `go('donghuaWatch',{slug:'${a.slug}',detailSlug:'${detailSlug}'})` : `go('donghuaDetail',{slug:'${a.slug}'})`;
                  return `
                  <div class="sched-item" onclick="${onclick}">
                    <img src="${a.poster}" alt="${esc(a.title)}" loading="lazy">
                    <div class="sched-name" style="transition: color var(--dur-fast) var(--ease)" onmouseover="this.style.color='var(--donghua-accent-bright)'" onmouseout="this.style.color=''">
                      ${esc(a.title)}
                      <div style="color:var(--text-400);font-size:0.7rem;font-weight:400;margin-top:2px;">${a.release_time || ''}</div>
                    </div>
                  </div>
                `}).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
    applyDelay();
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat jadwal donghua.</p></div></div>`;
  }
}
