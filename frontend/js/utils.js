/* ═══════════════════════════════════════════════════════════════════════════
   Utility Functions
   ═══════════════════════════════════════════════════════════════════════════ */

async function api(path) {
  const r = await fetch(`${API}${path}`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

function toast(msg, type = 'inf') {
  const c = document.getElementById('toasts');
  const icons = { ok: '✅', err: '❌', inf: 'ℹ️' };
  const d = document.createElement('div');
  d.className = `toast ${type}`;
  d.innerHTML = `<span>${icons[type]||'ℹ️'}</span> ${msg}`;
  c.appendChild(d);
  setTimeout(() => d.remove(), 3000);
}

function esc(s) {
  if (!s) return '';
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

function timeFmt(iso) {
  try {
    const d = new Date(iso), now = new Date(), diff = now - d;
    const m = Math.floor(diff/60000), h = Math.floor(diff/3600000), dd = Math.floor(diff/86400000);
    if (m < 1) return 'Baru saja';
    if (m < 60) return `${m} menit lalu`;
    if (h < 24) return `${h} jam lalu`;
    if (dd < 7) return `${dd} hari lalu`;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch { return ''; }
}

function skelCards(n = 12) {
  return Array(n).fill('').map(() =>
    `<div class="skel-card"><div class="skel skel-img"></div><div class="skel skel-line"></div><div class="skel skel-line-sm"></div></div>`
  ).join('');
}
