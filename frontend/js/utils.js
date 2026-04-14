/* =====================================================
   NEST GMS — Utilities & UI Helpers
   ===================================================== */

/* ── Auth State ── */
const Auth = {
  get token()  { return localStorage.getItem('nest_token'); },
  get user()   { try { return JSON.parse(localStorage.getItem('nest_user')); } catch { return null; } },
  set(token, user) { localStorage.setItem('nest_token', token); localStorage.setItem('nest_user', JSON.stringify(user)); },
  clear()      { localStorage.removeItem('nest_token'); localStorage.removeItem('nest_user'); },
  isAdmin()    { return this.user?.role === 'admin'; },
  isLoggedIn() { return !!this.token; },
};

/* ── Format helpers ── */
const fmt = {
  currency: (n) => 'Rs. ' + Number(n || 0).toLocaleString('en-PK'),
  date:     (d) => { if (!d) return '—'; return new Date(d).toLocaleDateString('en-PK', { day:'2-digit', month:'short', year:'numeric' }); },
  dateTime: (d) => { if (!d) return '—'; return new Date(d).toLocaleString('en-PK', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }); },
  dateInput:(d) => { if (!d) return ''; const dt = new Date(d); return dt.toISOString().split('T')[0]; },
  initials: (n) => (n || '?').split(' ').map(x => x[0]).join('').toUpperCase().slice(0, 2),
  nights:   (ci, co) => Math.max(1, Math.ceil((new Date(co) - new Date(ci)) / 86400000)),
  fullDate: () => new Date().toLocaleDateString('en-PK', { weekday:'long', day:'numeric', month:'long', year:'numeric' }),
  monthYear:() => new Date().toLocaleDateString('en-PK', { month:'long', year:'numeric' }),
};

/* ── DOM helpers ── */
const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const setText = (id, v, html = false) => { const el = $(id) || $(`#${id}`); if (el) { if (html) el.innerHTML = v; else el.textContent = v; } };
const setVal  = (id, v) => { const el = $(`#${id}`); if (el) el.value = v ?? ''; };
const getVal  = (id) => { const el = $(`#${id}`); return el ? el.value : ''; };
const show    = (id) => { const el = $(`#${id}`); if (el) el.style.display = ''; };
const hide    = (id) => { const el = $(`#${id}`); if (el) el.style.display = 'none'; };

/* ── Toast ── */
function toast(msg, type = 'success') {
  const icons = { success: 'fa-check-circle', error: 'fa-times-circle', warn: 'fa-exclamation-triangle' };
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `<i class="fas ${icons[type] || icons.success}"></i>${msg}`;
  document.getElementById('toastStack').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

/* ── Modals ── */
function openM(id)  { const m = document.getElementById(id); if (m) m.classList.add('open'); }
function closeM(id) { const m = document.getElementById(id); if (m) m.classList.remove('open'); }
function closeAllM(){ $$('.modal-bg').forEach(m => m.classList.remove('open')); }

/* ── Confirm dialog ── */
function confirm2(msg) {
  return new Promise(resolve => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-bg open';
    overlay.innerHTML = `
      <div class="modal-box" style="max-width:380px">
        <div class="modal-hd"><h3 class="modal-title">Confirm</h3></div>
        <div class="modal-bd"><p style="font-size:14px;color:var(--ink2)">${msg}</p></div>
        <div class="modal-ft">
          <button class="btn btn-ghost" id="cfNo">Cancel</button>
          <button class="btn btn-danger" id="cfYes">Delete</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    document.getElementById('cfYes').onclick = () => { overlay.remove(); resolve(true); };
    document.getElementById('cfNo').onclick  = () => { overlay.remove(); resolve(false); };
  });
}

/* ── Form validation ── */
function validateForm(fields) {
  let valid = true;
  fields.forEach(({ id, label, required, minLen }) => {
    const el = document.getElementById(id);
    const fg = el?.closest('.fg');
    if (!el) return;
    el.classList.remove('err');
    if (fg) fg.classList.remove('has-err');

    if (required && !el.value.trim()) {
      el.classList.add('err');
      if (fg) { fg.classList.add('has-err'); const em = fg.querySelector('.err-msg'); if (em) em.textContent = `${label} is required.`; }
      valid = false;
    } else if (minLen && el.value.trim().length < minLen) {
      el.classList.add('err');
      if (fg) { fg.classList.add('has-err'); const em = fg.querySelector('.err-msg'); if (em) em.textContent = `${label} must be at least ${minLen} characters.`; }
      valid = false;
    }
  });
  return valid;
}

/* ── Loading state ── */
function setLoading(btnId, loading, text = '') {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = loading;
  if (loading) {
    btn.dataset.orig = btn.innerHTML;
    btn.innerHTML = `<span class="spinner"></span> ${text || 'Saving...'}`;
  } else {
    btn.innerHTML = btn.dataset.orig || text;
  }
}

/* ── Table helper — renders a loading row ── */
function tableLoading(tbodyId, cols) {
  const el = document.getElementById(tbodyId);
  if (el) el.innerHTML = `<tr><td colspan="${cols}"><div class="loading-state"><span class="spinner-dark spinner"></span> Loading...</div></td></tr>`;
}

function tableEmpty(tbodyId, cols, msg = 'No records found', icon = 'fa-inbox') {
  const el = document.getElementById(tbodyId);
  if (el) el.innerHTML = `<tr><td colspan="${cols}"><div class="empty-state"><i class="fas ${icon}"></i><p>${msg}</p></div></td></tr>`;
}

/* ── SVG Bar Chart ── */
function drawBarChart(containerId, labels, datasets, height = 150) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const W = 360, H = height, pad = 30, bW = 14, grpGap = 20;
  const n = labels.length;
  const grpW = datasets.length * bW + (datasets.length - 1) * 3;
  const totalGap = W - pad * 2 - n * grpW;
  const gap = n > 1 ? totalGap / (n - 1) : 0;
  const allVals = datasets.flatMap(d => d.data);
  const maxV = Math.max(...allVals, 1);

  let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" class="chart">`;
  // Defs
  svg += '<defs>';
  datasets.forEach((ds, di) => {
    svg += `<linearGradient id="cg${di}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${ds.color}"/><stop offset="100%" stop-color="${ds.color}" stop-opacity="0.65"/></linearGradient>`;
  });
  svg += '</defs>';

  labels.forEach((lbl, i) => {
    const gx = pad + i * (grpW + gap);
    datasets.forEach((ds, di) => {
      const bh = Math.max(2, (ds.data[i] / maxV) * (H - 44));
      const x = gx + di * (bW + 3);
      const y = H - 24 - bh;
      svg += `<rect x="${x}" y="${y}" width="${bW}" height="${bh}" rx="3" fill="url(#cg${di})" opacity="0.9"/>`;
    });
    svg += `<text x="${pad + i*(grpW+gap) + grpW/2}" y="${H-7}" text-anchor="middle" font-size="9" fill="#A1A1AA" font-family="Plus Jakarta Sans">${lbl}</text>`;
  });

  // Legend
  datasets.forEach((ds, di) => {
    svg += `<rect x="${pad + di*70}" y="4" width="10" height="6" rx="2" fill="${ds.color}"/>`;
    svg += `<text x="${pad + di*70 + 13}" y="11" font-size="8.5" fill="#52525B" font-family="Plus Jakarta Sans">${ds.label}</text>`;
  });

  svg += '</svg>';
  container.innerHTML = svg;
}

/* ── Expense categories ── */
const EXP_CATS = {
  guest:   ['Drinks (Water)', 'Food', 'Laundry', 'Room Service', 'Other'],
  general: ['Soap', 'Tissue', 'Cleaning Material', 'WiFi Fees', 'Marketing Expense', 'Customer Refreshments', 'Stationery', 'Miscellaneous']
};

const MAINT_TYPES = ['AC Repair','Camera Repair','Light Repair','Lift Maintenance','New Purchase','Electrician','Plumber','Painting','Furniture','Other'];
const HRM_CATS = ['Staff Salary','Rent','Utility Bills','Grocery Bill','Other'];
const PAYMENT_METHODS = ['Cash','Card','Online','Bank Transfer','JazzCash','EasyPaisa'];

/* ── Expose globals ── */
window.Auth = Auth;
window.fmt  = fmt;
window.toast = toast;
window.openM = openM; window.closeM = closeM; window.closeAllM = closeAllM;
window.confirm2 = confirm2;
window.validateForm = validateForm;
window.setLoading = setLoading;
window.tableLoading = tableLoading;
window.tableEmpty = tableEmpty;
window.drawBarChart = drawBarChart;
window.setText = setText; window.setVal = setVal; window.getVal = getVal;
window.show = show; window.hide = hide;
window.EXP_CATS = EXP_CATS;
window.MAINT_TYPES = MAINT_TYPES;
window.HRM_CATS = HRM_CATS;
window.PAYMENT_METHODS = PAYMENT_METHODS;
window.$ = $; window.$$ = $$;
