/* =====================================================
   NEST GMS — Main Application (Part 2)
   Modules: Billing, Expenses, Maintenance, HRM, Reports, Staff
   ===================================================== */

/* ══════════════════════════════
   BILLING
══════════════════════════════ */
async function renderBilling() {
  document.getElementById('billingInvoice').style.display = 'none';
  document.getElementById('billingSelect').style.display = 'block';
  try {
    const { data: bks } = await api.getBookings();
    const sel = document.getElementById('bilBookingSel');
    sel.innerHTML = '<option value="">— Select a booking to generate invoice —</option>' +
      bks.map(b => {
        const g = b.guest?.name || '?';
        const r = b.room?.roomNumber || '?';
        return `<option value="${b._id}">${b.bookingNumber} — ${g} (Rm ${r}) — ${b.status}</option>`;
      }).join('');
  } catch (err) { toast(err.message, 'error'); }
}

async function loadBillingInvoice(id) {
  if (!id) return;
  await viewBooking(id);
}

function selectPayMethod(el, method) {
  $$('.pay-opt').forEach(p => p.classList.remove('sel'));
  el.classList.add('sel');
  toast(`Payment method: ${method}`);
}

async function markPaid() {
  if (!APP.editId) return;
  try {
    const { data: b } = await api.getBooking(APP.editId);
    await api.checkOut(APP.editId, { paidAmount: b.totalAmount, paymentMethod: getVal('bilPayMethod') || 'Cash' });
    toast('Invoice marked as paid! ✓');
    viewBooking(APP.editId);
  } catch (err) { toast(err.message, 'error'); }
}

/* ══════════════════════════════
   EXPENSES
══════════════════════════════ */
async function renderExpenses() {
  tableLoading('expTable', 7);
  try {
    const q = APP.expFilter !== 'all' ? `?category=${APP.expFilter}` : '';
    const { data: exps, total } = await api.getExpenses(q);

    // Summaries
    const { data: allExps } = await api.getExpenses();
    const guestTotal   = allExps.filter(e=>e.category==='guest').reduce((s,e)=>s+e.amount,0);
    const generalTotal = allExps.filter(e=>e.category==='general').reduce((s,e)=>s+e.amount,0);
    setText('expGuestTotal',   fmt.currency(guestTotal));
    setText('expGenTotal',     fmt.currency(generalTotal));
    setText('expGrandTotal',   fmt.currency(guestTotal+generalTotal));

    const rows = exps.length ? exps.map(e => `
      <tr>
        <td><span class="cat-pill cp-${e.category}">${e.category}</span></td>
        <td><div class="td-name">${e.subcategory}</div></td>
        <td class="td-num text-red">${fmt.currency(e.amount)}</td>
        <td>${fmt.date(e.date)}</td>
        <td class="text-muted fs12">${e.notes||'—'}</td>
        <td class="fs12">${e.addedBy?.name||'—'}</td>
        <td>
          <div class="tbl-actions">
            <button class="ibtn ib-edit" onclick="openEditExp('${e._id}')"><i class="fas fa-pen"></i></button>
            <button class="ibtn ib-del"  onclick="delExp('${e._id}')"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>`).join('') : '';

    if (!rows) { tableEmpty('expTable', 7, 'No expenses found', 'fa-receipt'); return; }
    setText('expTable', rows, true);
    $$('.expFTab').forEach(t => t.classList.toggle('on', t.dataset.f === APP.expFilter));
  } catch (err) {
    tableEmpty('expTable', 7, 'Error loading expenses');
    toast(err.message, 'error');
  }
}

function openAddExp() {
  APP.editId = null;
  setText('expMTitle', 'Add Expense');
  document.getElementById('expForm').reset();
  setVal('expDate', fmt.dateInput(new Date()));
  updateExpSubcats();
  openM('expModal');
}

async function openEditExp(id) {
  try {
    const { data: exps } = await api.getExpenses();
    const e = exps.find(ex => ex._id === id);
    if (!e) return;
    APP.editId = id;
    setText('expMTitle', 'Edit Expense');
    setVal('expCat', e.category); updateExpSubcats();
    setTimeout(() => setVal('expSubcat', e.subcategory), 10);
    setVal('expAmount', e.amount); setVal('expDate', fmt.dateInput(e.date)); setVal('expNotes', e.notes||'');
    openM('expModal');
  } catch (err) { toast(err.message, 'error'); }
}

function updateExpSubcats() {
  const cat = getVal('expCat');
  const opts = EXP_CATS[cat] || [];
  document.getElementById('expSubcat').innerHTML = opts.map(o => `<option>${o}</option>`).join('');
}

async function saveExp() {
  if (!validateForm([
    { id:'expAmount', label:'Amount', required:true },
    { id:'expDate',   label:'Date',   required:true },
  ])) return;

  const body = {
    category: getVal('expCat'), subcategory: getVal('expSubcat'),
    amount: +getVal('expAmount'), date: getVal('expDate'), notes: getVal('expNotes'),
  };

  setLoading('saveExpBtn', true);
  try {
    if (APP.editId) { await api.updateExpense(APP.editId, body); toast('Expense updated'); }
    else            { await api.createExpense(body); toast('Expense added'); }
    closeM('expModal');
    renderExpenses();
  } catch (err) { toast(err.message, 'error'); }
  finally { setLoading('saveExpBtn', false, '<i class="fas fa-save"></i> Save'); }
}

async function delExp(id) {
  if (!await confirm2('Delete this expense record?')) return;
  try {
    await api.deleteExpense(id);
    toast('Expense deleted', 'warn');
    renderExpenses();
  } catch (err) { toast(err.message, 'error'); }
}

/* ══════════════════════════════
   MAINTENANCE
══════════════════════════════ */
async function renderMaintenance() {
  tableLoading('maintTable', 6);
  try {
    const q = APP.maintFilter !== 'all' ? `?status=${APP.maintFilter}` : '';
    const { data: records, totalCost } = await api.getMaintenance(q);

    const { data: all } = await api.getMaintenance();
    const pending   = all.filter(m=>m.status==='pending').length;
    const completed = all.filter(m=>m.status==='completed').length;
    setText('maintTotalCost',  fmt.currency(all.reduce((s,m)=>s+m.cost,0)));
    setText('maintPending',    pending);
    setText('maintCompleted',  completed);

    const rows = records.length ? records.map(m => `
      <tr>
        <td><div class="td-name">${m.type}</div><div class="td-sub">${m.vendor||'—'}</div></td>
        <td style="max-width:200px;font-size:12px;color:var(--ink2)">${m.description}</td>
        <td class="td-num">${fmt.currency(m.cost)}</td>
        <td>${fmt.date(m.date)}</td>
        <td><span class="badge b-${m.status}">${m.status}</span></td>
        <td>
          <div class="tbl-actions">
            <button class="ibtn ib-edit"  onclick="openEditMaint('${m._id}')"><i class="fas fa-pen"></i></button>
            <button class="ibtn ib-del"   onclick="delMaint('${m._id}')"><i class="fas fa-trash"></i></button>
            <button class="ibtn ${m.status==='pending'?'ib-view':'ib-print'}" onclick="toggleMaintStatus('${m._id}','${m.status}')" title="${m.status==='pending'?'Mark Complete':'Mark Pending'}">
              <i class="fas ${m.status==='pending'?'fa-check':'fa-undo'}"></i>
            </button>
          </div>
        </td>
      </tr>`).join('') : '';

    if (!rows) { tableEmpty('maintTable', 6, 'No maintenance records', 'fa-tools'); return; }
    setText('maintTable', rows, true);
    $$('.maintFTab').forEach(t => t.classList.toggle('on', t.dataset.f === APP.maintFilter));
  } catch (err) {
    tableEmpty('maintTable', 6, 'Error loading records');
    toast(err.message, 'error');
  }
}

async function toggleMaintStatus(id, current) {
  const newStatus = current === 'pending' ? 'completed' : 'pending';
  try {
    await api.updateMaintenance(id, { status: newStatus, completedDate: newStatus === 'completed' ? new Date() : null });
    toast(`Status updated to ${newStatus}`);
    renderMaintenance();
  } catch (err) { toast(err.message, 'error'); }
}

function openAddMaint() {
  APP.editId = null;
  setText('maintMTitle', 'Add Maintenance Record');
  document.getElementById('maintForm').reset();
  setVal('maintDate', fmt.dateInput(new Date()));
  openM('maintModal');
}

async function openEditMaint(id) {
  try {
    const { data: records } = await api.getMaintenance();
    const m = records.find(r => r._id === id); if (!m) return;
    APP.editId = id;
    setText('maintMTitle', 'Edit Maintenance');
    setVal('maintType', m.type); setVal('maintDesc', m.description); setVal('maintCost', m.cost);
    setVal('maintDate', fmt.dateInput(m.date)); setVal('maintStatus', m.status);
    setVal('maintVendor', m.vendor||''); setVal('maintNotes', m.notes||'');
    openM('maintModal');
  } catch (err) { toast(err.message, 'error'); }
}

async function saveMaint() {
  if (!validateForm([
    { id:'maintType', label:'Type',   required:true },
    { id:'maintDesc', label:'Description', required:true },
    { id:'maintDate', label:'Date',   required:true },
  ])) return;

  const body = {
    type: getVal('maintType'), description: getVal('maintDesc'), cost: +getVal('maintCost')||0,
    date: getVal('maintDate'), status: getVal('maintStatus'), vendor: getVal('maintVendor'),
    notes: getVal('maintNotes'),
  };

  setLoading('saveMaintBtn', true);
  try {
    if (APP.editId) { await api.updateMaintenance(APP.editId, body); toast('Record updated'); }
    else            { await api.createMaintenance(body); toast('Record added'); }
    closeM('maintModal');
    renderMaintenance();
  } catch (err) { toast(err.message, 'error'); }
  finally { setLoading('saveMaintBtn', false, '<i class="fas fa-save"></i> Save'); }
}

async function delMaint(id) {
  if (!await confirm2('Delete this maintenance record?')) return;
  try {
    await api.deleteMaintenance(id);
    toast('Record deleted', 'warn');
    renderMaintenance();
  } catch (err) { toast(err.message, 'error'); }
}

/* ══════════════════════════════
   HRM
══════════════════════════════ */
async function renderHRM() {
  tableLoading('hrmTable', 6);
  try {
    const q = APP.hrmFilter !== 'all' ? `?category=${encodeURIComponent(APP.hrmFilter)}` : '';
    const { data: records } = await api.getHRM(q);
    const { data: summary }  = await api.getHRMSum();

    const catMap = {};
    summary.forEach(s => catMap[s._id] = s.total);
    setText('hrmSalary', fmt.currency(catMap['Staff Salary']||0));
    setText('hrmRent',   fmt.currency(catMap['Rent']||0));
    setText('hrmUtil',   fmt.currency(catMap['Utility Bills']||0));
    setText('hrmGroc',   fmt.currency(catMap['Grocery Bill']||0));
    setText('hrmGrand',  fmt.currency(Object.values(catMap).reduce((s,v)=>s+v,0)));

    const rows = records.length ? records.map(h => `
      <tr>
        <td><span class="cat-pill cp-hrm">${h.category}</span></td>
        <td><div class="td-name">${h.name}</div></td>
        <td>${h.month}</td>
        <td class="td-num text-red">${fmt.currency(h.amount)}</td>
        <td>${h.paymentMethod||'Cash'}</td>
        <td class="text-muted fs12">${h.notes||'—'}</td>
        <td>
          <div class="tbl-actions">
            <button class="ibtn ib-edit" onclick="openEditHRM('${h._id}')"><i class="fas fa-pen"></i></button>
            <button class="ibtn ib-del"  onclick="delHRM('${h._id}')"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>`).join('') : '';

    if (!rows) { tableEmpty('hrmTable', 7, 'No HRM records', 'fa-users-cog'); return; }
    setText('hrmTable', rows, true);
    $$('.hrmFTab').forEach(t => t.classList.toggle('on', t.dataset.f === APP.hrmFilter));
  } catch (err) {
    tableEmpty('hrmTable', 7, 'Error loading HRM records');
    toast(err.message, 'error');
  }
}

function openAddHRM() {
  APP.editId = null;
  setText('hrmMTitle', 'Add HRM Record');
  document.getElementById('hrmForm').reset();
  setVal('hrmDate',  fmt.dateInput(new Date()));
  setVal('hrmMonth', fmt.monthYear());
  openM('hrmModal');
}

async function openEditHRM(id) {
  try {
    const { data: records } = await api.getHRM();
    const h = records.find(r => r._id === id); if (!h) return;
    APP.editId = id;
    setText('hrmMTitle', 'Edit HRM Record');
    setVal('hrmCat', h.category); setVal('hrmName', h.name); setVal('hrmAmount', h.amount);
    setVal('hrmMonth', h.month); setVal('hrmDate', fmt.dateInput(h.date));
    setVal('hrmPayMethod', h.paymentMethod||'Cash'); setVal('hrmNotes', h.notes||'');
    openM('hrmModal');
  } catch (err) { toast(err.message, 'error'); }
}

async function saveHRM() {
  if (!validateForm([
    { id:'hrmName',   label:'Name/Description', required:true },
    { id:'hrmAmount', label:'Amount',            required:true },
  ])) return;

  const body = {
    category: getVal('hrmCat'), name: getVal('hrmName'), amount: +getVal('hrmAmount'),
    month: getVal('hrmMonth'), date: getVal('hrmDate'),
    paymentMethod: getVal('hrmPayMethod'), notes: getVal('hrmNotes'),
  };

  setLoading('saveHRMBtn', true);
  try {
    if (APP.editId) { await api.updateHRM(APP.editId, body); toast('Record updated'); }
    else            { await api.createHRM(body); toast('Record added'); }
    closeM('hrmModal');
    renderHRM();
  } catch (err) { toast(err.message, 'error'); }
  finally { setLoading('saveHRMBtn', false, '<i class="fas fa-save"></i> Save'); }
}

async function delHRM(id) {
  if (!await confirm2('Delete this HRM record?')) return;
  try {
    await api.deleteHRM(id);
    toast('Record deleted', 'warn');
    renderHRM();
  } catch (err) { toast(err.message, 'error'); }
}

/* ══════════════════════════════
   REPORTS
══════════════════════════════ */
async function renderReports() {
  try {
    const { data: d } = await api.getDashboard();
    const rooms = d.rooms;
    const occupied = rooms.stats.find(s=>s._id==='occupied')?.count || 0;

    setText('rTotalRev', fmt.currency(d.revenue.month));
    setText('rTotalExp', fmt.currency(d.expenses.month));
    setText('rProfit',   fmt.currency(d.revenue.profit));
    setText('rOccRate',  rooms.occupancyRate+'%');
    setText('rActive',   d.bookings.active);
    setText('rGuests',   d.guests.total);
    setText('rRooms',    rooms.total);

    // Monthly report
    const yr = new Date().getFullYear();
    const { data: monthly } = await api.getMonthly(yr);
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

    const revByMonth = Array(12).fill(0);
    const expByMonth = Array(12).fill(0);
    monthly.revenueByMonth?.forEach(m => revByMonth[m._id.month-1] = m.revenue);
    monthly.expensesByMonth?.forEach(m => expByMonth[m._id.month-1] = m.total);

    drawBarChart('reportChart', months, [
      { label: 'Revenue',  color: '#1D4645', data: revByMonth },
      { label: 'Expenses', color: '#991B1B', data: expByMonth },
    ], 180);

    // Expense breakdown
    const { data: expSum } = await api.getExpSummary();
    const { data: hrmSum } = await api.getHRMSum();
    const { data: maintRecs } = await api.getMaintenance();
    const maintTotal = maintRecs.reduce((s,m)=>s+m.cost,0);

    const hrmMap = {};
    hrmSum.forEach(h => hrmMap[h._id] = h.total);

    const breakdown = [
      { label: 'Staff Salary',   val: hrmMap['Staff Salary']||0,   color: '#1D4645' },
      { label: 'Rent',           val: hrmMap['Rent']||0,           color: '#B5812A' },
      { label: 'Utilities',      val: hrmMap['Utility Bills']||0,  color: '#1E40AF' },
      { label: 'Maintenance',    val: maintTotal,                   color: '#92400E' },
      { label: 'Guest Expenses', val: expSum.filter(e=>e._id.category==='guest').reduce((s,e)=>s+e.total,0), color: '#5B21B6' },
      { label: 'Gen. Expenses',  val: expSum.filter(e=>e._id.category==='general').reduce((s,e)=>s+e.total,0), color: '#0E7490' },
      { label: 'Grocery',        val: hrmMap['Grocery Bill']||0,   color: '#15803D' },
    ];

    const maxVal = Math.max(...breakdown.map(b=>b.val), 1);
    const bkHtml = breakdown.map(b => `
      <div class="prog-row">
        <span class="prog-lbl">${b.label}</span>
        <div class="prog-bar"><div class="prog-fill" style="width:${Math.round(b.val/maxVal*100)}%;background:${b.color}"></div></div>
        <span class="prog-val" style="font-size:11px">${fmt.currency(b.val).replace('Rs. ','')}</span>
      </div>`).join('');
    setText('expBreakdown', bkHtml, true);

  } catch (err) { toast('Error loading reports: ' + err.message, 'error'); }
}

/* ══════════════════════════════
   STAFF MANAGEMENT
══════════════════════════════ */
async function renderStaff() {
  tableLoading('staffTable', 6);
  try {
    const { data: users } = await api.getUsers();
    const rows = users.map(u => `
      <tr>
        <td>
          <div class="d-flex ai-c gap-8">
            <div class="av">${fmt.initials(u.name)}</div>
            <div><div class="td-name">${u.name}</div><div class="td-sub">${u.email}</div></div>
          </div>
        </td>
        <td><span class="badge b-${u.role}">${u.role}</span></td>
        <td>${u.shift}</td>
        <td>${u.phone||'—'}</td>
        <td><span class="badge ${u.isActive?'b-active':'b-cancelled'}">${u.isActive?'Active':'Inactive'}</span></td>
        <td>
          <div class="tbl-actions">
            <button class="ibtn ib-edit" onclick="openEditStaff('${u._id}')"><i class="fas fa-pen"></i></button>
          </div>
        </td>
      </tr>`).join('');
    setText('staffTable', rows || '', true);
    if (!rows) tableEmpty('staffTable', 6, 'No staff found', 'fa-users');
  } catch (err) { tableEmpty('staffTable', 6, 'Error'); toast(err.message,'error'); }
}

function openAddStaff() {
  APP.editId = null;
  setText('staffMTitle', 'Add Staff');
  document.getElementById('staffForm').reset();
  openM('staffModal');
}

async function openEditStaff(id) {
  try {
    const { data: users } = await api.getUsers();
    const u = users.find(us => us._id === id); if (!u) return;
    APP.editId = id;
    setText('staffMTitle', `Edit — ${u.name}`);
    setVal('sName', u.name); setVal('sEmail', u.email); setVal('sRole', u.role);
    setVal('sShift', u.shift); setVal('sPhone', u.phone||'');
    document.getElementById('sActive').checked = u.isActive;
    openM('staffModal');
  } catch (err) { toast(err.message,'error'); }
}

async function saveStaff() {
  if (!validateForm([
    { id:'sName',  label:'Name',  required:true },
    { id:'sEmail', label:'Email', required:true },
  ])) return;

  const body = {
    name: getVal('sName'), email: getVal('sEmail'), role: getVal('sRole'),
    shift: getVal('sShift'), phone: getVal('sPhone'),
    isActive: document.getElementById('sActive').checked,
  };
  if (!APP.editId) body.password = getVal('sPass') || 'staff123';

  setLoading('saveStaffBtn', true);
  try {
    if (APP.editId) { await api.updateUser(APP.editId, body); toast('Staff updated'); }
    else            { await api.createUser(body); toast('Staff added (password: staff123)'); }
    closeM('staffModal');
    renderStaff();
  } catch (err) { toast(err.message, 'error'); }
  finally { setLoading('saveStaffBtn', false, '<i class="fas fa-save"></i> Save'); }
}

/* ══════════════════════════════
   INIT
══════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Check auth
  if (Auth.isLoggedIn()) {
    document.getElementById('login-page').style.display = 'none';
    document.getElementById('app').style.display = 'flex';
    initApp();
  }

  // Login form
  document.getElementById('loginForm')?.addEventListener('submit', handleLogin);

  // Close modals on overlay click
  $$('.modal-bg').forEach(m => m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); }));

  // Sidebar overlay
  document.querySelector('.sb-overlay')?.addEventListener('click', closeSidebar);

  // Expense cat change
  document.getElementById('expCat')?.addEventListener('change', updateExpSubcats);

  // Guest search
  let searchTimer;
  document.getElementById('guestSearchInput')?.addEventListener('input', e => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => renderGuests(e.target.value.trim()), 400);
  });

  // Billing booking select
  document.getElementById('bilBookingSel')?.addEventListener('change', e => loadBillingInvoice(e.target.value));

  // Invoice add extra
  document.getElementById('addExtraBtn')?.addEventListener('click', async () => {
    const desc = getVal('extraDesc'), amount = +getVal('extraAmount');
    if (!desc || !amount) { toast('Enter description and amount', 'error'); return; }
    if (!APP.editId) { toast('No booking selected', 'error'); return; }
    try {
      await api.addExtra(APP.editId, { description: desc, amount });
      setVal('extraDesc', ''); setVal('extraAmount', '');
      await viewBooking(APP.editId);
      toast('Extra charge added');
    } catch (err) { toast(err.message, 'error'); }
  });
});
