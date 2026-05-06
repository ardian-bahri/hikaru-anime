/* ═══════════════════════════════════════════════════════════════════════════
   Anime Schedule
   ═══════════════════════════════════════════════════════════════════════════ */

async function renderSchedule() {
  const m = document.getElementById('main');
  m.innerHTML = `<div class="container page-fade" style="padding-top:28px"><div class="section-head"><h2 class="section-title">📅 Jadwal Anime <span class="section-bar"></span></h2></div><div class="schedule-grid">${Array(7).fill('').map(()=>`<div class="skel-card"><div class="skel" style="height:40px"></div><div style="padding:10px"><div class="skel" style="height:44px;margin-bottom:6px;border-radius:6px"></div><div class="skel" style="height:44px;margin-bottom:6px;border-radius:6px"></div></div></div>`).join('')}</div></div>`;

  try {
    const d = (await api('/schedule')).data;
    const days = d.days || d || [];
    const dayMap = { Monday:'Senin', Tuesday:'Selasa', Wednesday:'Rabu', Thursday:'Kamis', Friday:'Jumat', Saturday:'Sabtu', Sunday:'Minggu' };
    const todayIdx = new Date().getDay();
    const todayEn = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][todayIdx];

    m.innerHTML = `
      <div class="container page-fade" style="padding-top:28px">
        <button class="back-btn" onclick="goBack()">← Kembali</button>
        <div class="section-head"><h2 class="section-title">📅 Jadwal Anime <span class="section-bar"></span></h2></div>
        <div class="schedule-grid">
          ${days.map(dayData => `
            <div class="sched-card">
              <div class="sched-day ${dayData.day === todayEn ? 'today' : ''}">${dayData.day === todayEn ? '📌 ' : ''}${dayMap[dayData.day] || dayData.day}</div>
              <div class="sched-list">
                ${(dayData.animeList||[]).map(a => `
                  <div class="sched-item" onclick="go('detail',{id:'${a.animeId}'})">
                    <img src="${a.poster}" alt="${a.title}" loading="lazy">
                    <div class="sched-name">${a.title}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
  } catch (e) {
    m.innerHTML = `<div class="container" style="padding-top:40px"><div class="empty-box"><div class="empty-icon">😵</div><p>Gagal memuat jadwal.</p></div></div>`;
  }
}
