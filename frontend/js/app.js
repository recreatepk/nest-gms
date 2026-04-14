/* =====================================================
   NEST GMS — Main Application (Part 1)
   Modules: Auth, Navigation, Dashboard, Rooms, Bookings
   ===================================================== */

/* ══════════════════════════════
   APP STATE
══════════════════════════════ */
const APP = {
  page: 'dashboard',
  roomFilter: 'all',
  bkFilter: 'all',
  expFilter: 'all',
  maintFilter: 'all',
  hrmFilter: 'all',
  editId: null,
  editModule: null,
};

const PAGE_TITLES = {
  dashboard: 'Dashboard', rooms: 'Room Management', bookings: 'Booking Management',
  guests: 'Guest Management', billing: 'Billing', expenses: 'Expense Management',
  maintenance: 'Maintenance', hrm: 'HRM & Operations', reports: 'Reports & Analytics',
  staff: 'Staff Management'
};

/* ══════════════════════════════
   AUTH
══════════════════════════════ */
async function handleLogin(e) {
  e.preventDefault();
  const email = getVal('loginEmail'), password = getVal('loginPass');
  if (!email || !password) { toast('Please enter your credentials', 'error'); return; }

  setLoading('loginBtn', true, 'Signing in...');
  try {
    const res = await api.login({ email, password });
    Auth.set(res.token, res.user);
    document.getElementById('login-page').style.display = 'none';
    document.getElementById('app').style.display = 'flex';
    initApp();
    toast(`Welcome back, ${res.user.name}! 👋`);
  } catch (err) {
    toast(err.message || 'Login failed', 'error');
  } finally {
    setLoading('loginBtn', false);
  }
}

function handleLogout() {
  Auth.clear();
  document.getElementById('app').style.display = 'none';
  document.getElementById('login-page').style.display = 'flex';
  toast('Logged out successfully', 'warn');
}

function initApp() {
  const user = Auth.user;
  if (!user) return;
  // Set user info in sidebar
  const av = fmt.initials(user.name);
  $$('.sb-av, .t-av').forEach(el => el.textContent = av);
  setText('sbUserName', user.name);
  setText('sbUserRole', `${user.role === 'admin' ? '⭐ Admin' : '🏷️ Receptionist'} · ${user.shift} shift`);
  setText('topbarDate', fmt.fullDate());

  // Hide admin-only elements for receptionists
  if (!Auth.isAdmin()) {
    $$('.admin-only').forEach(el => el.style.display = 'none');
  }

  navigate('dashboard');
}

/* ══════════════════════════════
   NAVIGATION
══════════════════════════════ */
function navigate(page) {
  APP.page = page;
  $$('.page').forEach(p => p.classList.remove('on'));
  const pg = document.getElementById(`pg-${page}`);
  if (pg) pg.classList.add('on');
  $$('.nav-btn, .bnav-item').forEach(n => n.classList.toggle('on', n.dataset.page === page));
  setText('topbarTitle', PAGE_TITLES[page] || 'Dashboard');
  closeSidebar();
  renderPage(page);
}

function openSidebar()  { document.querySelector('.sidebar').classList.add('open'); document.querySelector('.sb-overlay').classList.add('open'); }
function closeSidebar() { document.querySelector('.sidebar').classList.remove('open'); document.querySelector('.sb-overlay').classList.remove('open'); }

function renderPage(p) {
  const map = {
    dashboard: renderDashboard, rooms: renderRooms, bookings: renderBookings,
    guests: renderGuests, billing: renderBilling, expenses: renderExpenses,
    maintenance: renderMaintenance, hrm: renderHRM, reports: renderReports,
    staff: renderStaff
  };
  if (map[p]) map[p]();
}

/* ══════════════════════════════
   DASHBOARD
══════════════════════════════ */
async function renderDashboard() {
  try {
    const { data: d } = await api.getDashboard();
    const rooms = d.rooms;
    const available = rooms.stats.find(s => s._id === 'available')?.count || 0;
    const occupied  = rooms.stats.find(s => s._id === 'occupied')?.count || 0;
    const cleaning  = rooms.stats.find(s => s._id === 'cleaning')?.count || 0;

    setText('dTotal',   rooms.total);
    setText('dAvail',   available);
    setText('dOcc',     occupied);
    setText('dToday',   d.bookings.today);
    setText('dRev',     fmt.currency(d.revenue.today));
    setText('dMthRev',  fmt.currency(d.revenue.month));
    setText('dMthExp',  fmt.currency(d.expenses.month));
    setText('dProfit',  fmt.currency(d.revenue.profit));
    setText('dGuests',  d.guests.total);
    setText('dActive',  d.bookings.active);
    setText('dOccPct',  rooms.occupancyRate + '%');
    const occBar = document.getElementById('dOccBar');
    if (occBar) occBar.style.width = rooms.occupancyRate + '%';

    // Room type progress
    const typeData = [
      { label: 'Classic Single',       color: '#1D4645' },
      { label: 'Classic Double/Twin',  color: '#B5812A' },
      { label: 'Business Single',      color: '#1E40AF' },
      { label: 'Business Double/Twin', color: '#5B21B6' },
    ];
    // Load rooms for type breakdown
    const { data: allRooms } = await api.getRooms();
    const progHtml = typeData.map(t => {
      const all = allRooms.filter(r => r.type === t.label).length;
      const occ = allRooms.filter(r => r.type === t.label && r.status === 'occupied').length;
      const pct = all ? Math.round(occ / all * 100) : 0;
      return `<div class="prog-row">
        <span class="prog-lbl" style="font-size:11px">${t.label}</span>
        <div class="prog-bar"><div class="prog-fill" style="width:${pct}%;background:${t.color}"></div></div>
        <span class="prog-val">${pct}%</span>
      </div>`;
    }).join('');
    setText('dRoomTypes', progHtml, true);

    // Recent bookings
    const { data: bks } = await api.getBookings('?limit=5');
    const bkHtml = bks.length ? bks.map(b => `
      <div class="li">
        <div class="li-ico li-ico-gold"><i class="fas fa-bed"></i></div>
        <div class="li-body">
          <div class="li-title">${b.guest?.name || '—'}</div>
          <div class="li-info">Rm ${b.room?.roomNumber} · ${fmt.date(b.checkIn)} → ${fmt.date(b.checkOut)}</div>
        </div>
        <div class="li-right">
          <div class="li-amount">${fmt.currency(b.totalAmount)}</div>
          <span class="badge b-${b.status}">${b.status}</span>
        </div>
      </div>`).join('') : '<div class="empty-state" style="padding:20px"><i class="fas fa-calendar-times"></i><p>No bookings yet</p></div>';
    setText('dRecentBk', bkHtml, true);

    // Recent expenses
    const { data: exps } = await api.getExpenses('?limit=5');
    const expHtml = exps.length ? exps.map(e => `
      <div class="li">
        <div class="li-ico li-ico-red"><i class="fas fa-receipt"></i></div>
        <div class="li-body">
          <div class="li-title">${e.subcategory}</div>
          <div class="li-info">${e.category === 'guest' ? 'Guest' : 'General'} · ${fmt.date(e.date)}</div>
        </div>
        <div class="li-right"><div class="li-amount text-red">${fmt.currency(e.amount)}</div></div>
      </div>`).join('') : '<div class="empty-state" style="padding:20px"><i class="fas fa-receipt"></i><p>No expenses yet</p></div>';
    setText('dRecentExp', expHtml, true);

    // Build real weekly chart from actual bookings data
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1));
    weekStart.setHours(0,0,0,0);

    const checkInCounts  = new Array(7).fill(0);
    const checkOutCounts = new Array(7).fill(0);
    bks.forEach(b => {
      const ci = new Date(b.checkIn);
      const co = new Date(b.checkOut);
      const ciDay = Math.floor((ci - weekStart) / 86400000);
      const coDay = Math.floor((co - weekStart) / 86400000);
      if (ciDay >= 0 && ciDay < 7) checkInCounts[ciDay]++;
      if (coDay >= 0 && coDay < 7) checkOutCounts[coDay]++;
    });

    const labels = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    drawBarChart('dWeekChart', labels, [
      { label: 'Check-ins',  color: '#1D4645', data: checkInCounts },
      { label: 'Check-outs', color: '#B5812A', data: checkOutCounts }
    ]);

  } catch (err) {
    toast('Error loading dashboard: ' + err.message, 'error');
  }
}

/* ══════════════════════════════
   ROOMS
══════════════════════════════ */
async function renderRooms() {
  try {
    const q = APP.roomFilter !== 'all' ? `?status=${APP.roomFilter}` : '';
    const { data: rooms, count } = await api.getRooms(q);

    const html = rooms.length ? rooms.map(r => `
      <div class="room-card rc-${r.status}">
        <div class="d-flex jc-sb ai-c" style="margin-top:4px">
          <div>
            ${r.isSuite ? '<span class="room-suite-badge"><i class="fas fa-star" style="font-size:8px"></i> 3-Bed Suite</span>' : ''}
            <div class="room-num">Rm ${r.roomNumber}</div>
            <div class="room-type">${r.type}</div>
          </div>
          <span class="badge b-${r.status}">${r.status}</span>
        </div>
        <div class="room-price">${fmt.currency(r.pricePerNight)}<span style="font-size:10px;font-weight:400;color:var(--ink3)">/night</span></div>
        <div class="room-amenities">${r.amenities.slice(0,3).join(' · ')}</div>
        <div class="room-actions">
          <button class="ibtn ib-edit" onclick="openEditRoom('${r._id}')" title="Edit"><i class="fas fa-pen"></i></button>
          <button class="ibtn ib-del admin-only" onclick="delRoom('${r._id}','${r.roomNumber}')" title="Delete"><i class="fas fa-trash"></i></button>
          <div style="margin-left:auto;display:flex;gap:6px">
            ${r.status !== 'available'  ? `<button class="btn btn-ghost btn-sm" onclick="setRoomStatus('${r._id}','available')">✓ Available</button>` : ''}
            ${r.status !== 'cleaning'   ? `<button class="btn btn-ghost btn-sm" onclick="setRoomStatus('${r._id}','cleaning')">🧹 Clean</button>` : ''}
          </div>
        </div>
      </div>`).join('') :
      `<div class="empty-state" style="grid-column:1/-1"><i class="fas fa-door-open"></i><p>No rooms found</p></div>`;

    setText('roomGrid', html, true);

    // Update filter counts
    const { data: all } = await api.getRooms();
    const counts = {
      all: all.length,
      available: all.filter(r=>r.status==='available').length,
      occupied:  all.filter(r=>r.status==='occupied').length,
      cleaning:  all.filter(r=>r.status==='cleaning').length,
    };
    $$('.rfTab').forEach(t => {
      t.classList.toggle('on', t.dataset.f === APP.roomFilter);
      const cnt = t.querySelector('.rcnt');
      if (cnt) cnt.textContent = counts[t.dataset.f] || 0;
    });

    if (!Auth.isAdmin()) $$('.admin-only').forEach(el => el.style.display = 'none');
  } catch (err) {
    toast('Error loading rooms: ' + err.message, 'error');
  }
}

async function setRoomStatus(id, status) {
  try {
    await api.updateRoomStatus(id, status);
    toast(`Room status → ${status}`);
    renderRooms();
  } catch (err) { toast(err.message, 'error'); }
}

function openAddRoom() {
  APP.editId = null;
  setText('roomMTitle', 'Add New Room');
  document.getElementById('roomForm').reset();
  openM('roomModal');
}

async function openEditRoom(id) {
  try {
    const { data: r } = await api.getRoom(id);
    APP.editId = id;
    setText('roomMTitle', `Edit Room ${r.roomNumber}`);
    setVal('rNum', r.roomNumber); setVal('rType', r.type); setVal('rFloor', r.floor);
    setVal('rPrice', r.pricePerNight); setVal('rCap', r.capacity); setVal('rStatus', r.status);
    setVal('rAmenities', r.amenities.join(', ')); setVal('rNotes', r.notes || '');
    document.getElementById('rSuite').checked = r.isSuite;
    openM('roomModal');
  } catch (err) { toast(err.message, 'error'); }
}

async function saveRoom() {
  if (!validateForm([
    { id:'rNum', label:'Room Number', required:true },
    { id:'rPrice', label:'Price', required:true },
  ])) return;

  const body = {
    roomNumber: getVal('rNum'), type: getVal('rType'), floor: getVal('rFloor'),
    capacity: +getVal('rCap') || 1, pricePerNight: +getVal('rPrice'),
    status: getVal('rStatus'), isSuite: document.getElementById('rSuite').checked,
    amenities: getVal('rAmenities').split(',').map(s=>s.trim()).filter(Boolean),
    notes: getVal('rNotes'),
  };

  setLoading('saveRoomBtn', true);
  try {
    if (APP.editId) {
      await api.updateRoom(APP.editId, body);
      toast('Room updated successfully');
    } else {
      await api.createRoom(body);
      toast('Room added successfully');
    }
    closeM('roomModal');
    renderRooms();
  } catch (err) { toast(err.message, 'error'); }
  finally { setLoading('saveRoomBtn', false, '<i class="fas fa-save"></i> Save Room'); }
}

async function delRoom(id, num) {
  if (!await confirm2(`Delete Room ${num}? This action cannot be undone.`)) return;
  try {
    await api.deleteRoom(id);
    toast(`Room ${num} deleted`, 'warn');
    renderRooms();
  } catch (err) { toast(err.message, 'error'); }
}

/* ══════════════════════════════
   BOOKINGS
══════════════════════════════ */
async function renderBookings() {
  tableLoading('bkTable', 8);
  try {
    const q = APP.bkFilter !== 'all' ? `?status=${APP.bkFilter}` : '';
    const { data: bks } = await api.getBookings(q);

    const rows = bks.length ? bks.map(b => `
      <tr>
        <td>
          <div class="d-flex ai-c gap-8">
            <div class="av">${fmt.initials(b.guest?.name||'?')}</div>
            <div><div class="td-name">${b.guest?.name||'—'}</div><div class="td-sub">${b.guest?.phone||''}</div></div>
          </div>
        </td>
        <td><div class="td-name">Rm ${b.room?.roomNumber||'—'}</div><div class="td-sub">${b.room?.type||''}</div></td>
        <td>${fmt.date(b.checkIn)}</td>
        <td>${fmt.date(b.checkOut)}</td>
        <td>${b.nights || fmt.nights(b.checkIn, b.checkOut)} nts</td>
        <td><span class="badge b-${b.status}">${b.status}</span></td>
        <td><span class="badge b-${b.paymentStatus}">${b.paymentStatus}</span></td>
        <td class="td-num">${fmt.currency(b.totalAmount)}</td>
        <td>
          <div class="tbl-actions">
            <button class="ibtn ib-view"  onclick="viewBooking('${b._id}')" title="View/Invoice"><i class="fas fa-eye"></i></button>
            <button class="ibtn ib-edit"  onclick="openEditBk('${b._id}')" title="Edit"><i class="fas fa-pen"></i></button>
            ${b.status==='active' ? `<button class="ibtn ib-print" onclick="checkoutModal('${b._id}')" title="Check-out"><i class="fas fa-sign-out-alt"></i></button>` : ''}
            <button class="ibtn ib-del admin-only" onclick="delBk('${b._id}','${b.bookingNumber}')" title="Delete"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>`).join('') : '';

    if (!rows) { tableEmpty('bkTable', 8, 'No bookings found', 'fa-calendar-times'); return; }
    setText('bkTable', rows, true);

    $$('.bkFTab').forEach(t => t.classList.toggle('on', t.dataset.f === APP.bkFilter));
    if (!Auth.isAdmin()) $$('.admin-only').forEach(el => el.style.display = 'none');
  } catch (err) {
    tableEmpty('bkTable', 8, 'Error loading bookings');
    toast(err.message, 'error');
  }
}

async function openAddBk() {
  APP.editId = null;
  setText('bkMTitle', 'New Booking');
  document.getElementById('bkForm').reset();
  await fillBkDropdowns();
  document.getElementById('bkCheckIn').min = fmt.dateInput(new Date());
  openM('bkModal');
}

async function openEditBk(id) {
  try {
    const { data: b } = await api.getBooking(id);
    APP.editId = id;
    setText('bkMTitle', `Edit ${b.bookingNumber}`);
    await fillBkDropdowns();
    setTimeout(() => {
      setVal('bkGuest',   b.guest?._id);
      setVal('bkRoom',    b.room?._id);
      setVal('bkCheckIn', fmt.dateInput(b.checkIn));
      setVal('bkCheckOut',fmt.dateInput(b.checkOut));
      setVal('bkAdults',  b.adults);
      setVal('bkChildren',b.children);
      setVal('bkDiscount',b.discount);
      setVal('bkPaid',    b.paidAmount);
      setVal('bkPayMethod',b.paymentMethod);
      setVal('bkStatus',  b.status);
      setVal('bkPurpose', b.purpose || '');
      setVal('bkNotes',   b.notes || '');
    }, 10);
    openM('bkModal');
  } catch (err) { toast(err.message, 'error'); }
}

async function fillBkDropdowns() {
  try {
    const [{ data: guests }, { data: rooms }] = await Promise.all([api.getGuests(), api.getRooms()]);
    document.getElementById('bkGuest').innerHTML =
      '<option value="">— Select Guest —</option>' +
      guests.map(g => `<option value="${g._id}">${g.name} (${g.phone})</option>`).join('');
    document.getElementById('bkRoom').innerHTML =
      '<option value="">— Select Room —</option>' +
      rooms.map(r => `<option value="${r._id}">Rm ${r.roomNumber} — ${r.type} — ${fmt.currency(r.pricePerNight)}/nt${r.status!=='available'?' ['+r.status+']':''}</option>`).join('');
  } catch (err) { toast('Error loading dropdowns', 'error'); }
}

async function saveBk() {
  if (!validateForm([
    { id:'bkGuest',   label:'Guest',     required:true },
    { id:'bkRoom',    label:'Room',      required:true },
    { id:'bkCheckIn', label:'Check-in',  required:true },
    { id:'bkCheckOut',label:'Check-out', required:true },
  ])) return;

  const ci = getVal('bkCheckIn'), co = getVal('bkCheckOut');
  if (new Date(co) <= new Date(ci)) { toast('Check-out must be after check-in', 'error'); return; }

  const body = {
    guestId: getVal('bkGuest'), roomId: getVal('bkRoom'),
    checkIn: ci, checkOut: co,
    adults: +getVal('bkAdults') || 1, children: +getVal('bkChildren') || 0,
    discount: +getVal('bkDiscount') || 0, paidAmount: +getVal('bkPaid') || 0,
    paymentMethod: getVal('bkPayMethod'), purpose: getVal('bkPurpose'), notes: getVal('bkNotes'),
  };

  setLoading('saveBkBtn', true);
  try {
    if (APP.editId) {
      await api.updateBooking(APP.editId, body);
      toast('Booking updated');
    } else {
      await api.createBooking(body);
      toast('Booking created! Room marked as occupied.');
    }
    closeM('bkModal');
    renderBookings();
  } catch (err) { toast(err.message, 'error'); }
  finally { setLoading('saveBkBtn', false, '<i class="fas fa-save"></i> Save Booking'); }
}

async function delBk(id, num) {
  if (!await confirm2(`Delete booking ${num}? Room will be freed.`)) return;
  try {
    await api.deleteBooking(id);
    toast(`Booking ${num} deleted`, 'warn');
    renderBookings();
  } catch (err) { toast(err.message, 'error'); }
}

async function checkoutModal(id) {
  try {
    const { data: b } = await api.getBooking(id);
    APP.editId = id;
    setText('coBookingNum', b.bookingNumber);
    setText('coGuestName',  b.guest?.name || '—');
    setText('coRoom',       `Rm ${b.room?.roomNumber} (${b.room?.type})`);
    setText('coTotal',      fmt.currency(b.totalAmount));
    setText('coPaid',       fmt.currency(b.paidAmount));
    setText('coBalance',    fmt.currency(b.balance));
    setVal('coPaidNow', b.balance);
    setVal('coPayMethod', b.paymentMethod);
    openM('checkoutModal');
  } catch (err) { toast(err.message, 'error'); }
}

async function doCheckout() {
  setLoading('doCheckoutBtn', true);
  try {
    await api.checkOut(APP.editId, {
      paidAmount: +getVal('coPaidNow'),
      paymentMethod: getVal('coPayMethod')
    });
    toast('Check-out completed! Room set to Cleaning.');
    closeM('checkoutModal');
    renderBookings();
  } catch (err) { toast(err.message, 'error'); }
  finally { setLoading('doCheckoutBtn', false, '<i class="fas fa-sign-out-alt"></i> Confirm Check-out'); }
}

async function viewBooking(id) {
  try {
    const { data: b } = await api.getBooking(id);
    APP.editId = id;
    // Populate invoice
    const n = b.nights || fmt.nights(b.checkIn, b.checkOut);
    setText('invNum',       b.bookingNumber);
    setText('invGuest',     b.guest?.name || '—');
    setText('invPhone',     b.guest?.phone || '—');
    setText('invCnic',      b.guest?.cnic || '—');
    setText('invRoom',      `Room ${b.room?.roomNumber} (${b.room?.type})`);
    setText('invDates',     `${fmt.date(b.checkIn)} – ${fmt.date(b.checkOut)}`);
    setText('invNights',    `${n} night${n!==1?'s':''}`);
    setText('invRate',      fmt.currency(b.roomRate));
    setText('invRoomCharge',fmt.currency(b.roomCharges));
    setText('invExtras',    fmt.currency(b.totalExtras));
    setText('invDiscount',  fmt.currency(b.discount));
    setText('invTotal',     fmt.currency(b.totalAmount));
    setText('invPaid',      fmt.currency(b.paidAmount));
    setText('invBalance',   fmt.currency(b.balance));

    const statusEl = document.getElementById('invPayStatus');
    if (statusEl) { statusEl.className = `badge b-${b.paymentStatus}`; statusEl.textContent = b.paymentStatus; }

    // Extra charges list
    const extHtml = b.extraCharges?.length ? b.extraCharges.map(e =>
      `<div class="inv-row"><span class="inv-lbl">${e.description}</span><span class="inv-val">${fmt.currency(e.amount)}</span></div>`
    ).join('') : '<div style="font-size:12px;color:var(--ink3);padding:6px 0">No extra charges</div>';
    setText('invExtrasList', extHtml, true);

    navigate('billing');
    // Show invoice section
    document.getElementById('billingInvoice').style.display = 'block';
    document.getElementById('billingSelect').style.display = 'none';
  } catch (err) { toast(err.message, 'error'); }
}

/* ══════════════════════════════
   GUESTS
══════════════════════════════ */
async function renderGuests(search = '') {
  tableLoading('guestTable', 7);
  try {
    const q = search ? `?search=${encodeURIComponent(search)}` : '';
    const { data: guests } = await api.getGuests(q);

    const rows = guests.length ? guests.map(g => `
      <tr>
        <td>
          <div class="d-flex ai-c gap-8">
            <div class="av av-lg">${fmt.initials(g.name)}</div>
            <div><div class="td-name">${g.name}${g.isVIP?'  <span class="badge b-gold" style="background:#fef3c7;color:#92400e">VIP</span>':''}</div><div class="td-sub">${g.email||'—'}</div></div>
          </div>
        </td>
        <td>${g.phone}</td>
        <td class="fs12 text-muted">${g.cnic||'—'}</td>
        <td>${g.city||g.address?.split(',')[0]||'—'}</td>
        <td><span class="badge b-active">${g.totalVisits} visit${g.totalVisits!==1?'s':''}</span></td>
        <td class="td-num">${fmt.currency(g.totalSpent)}</td>
        <td>
          <div class="tbl-actions">
            <button class="ibtn ib-view"  onclick="viewGuest('${g._id}')" title="View"><i class="fas fa-eye"></i></button>
            <button class="ibtn ib-edit"  onclick="openEditGuest('${g._id}')" title="Edit"><i class="fas fa-pen"></i></button>
            <button class="ibtn ib-del admin-only" onclick="delGuest('${g._id}','${g.name}')" title="Delete"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>`).join('') : '';

    if (!rows) { tableEmpty('guestTable', 7, 'No guests found', 'fa-users'); return; }
    setText('guestTable', rows, true);
    if (!Auth.isAdmin()) $$('.admin-only').forEach(el => el.style.display = 'none');
  } catch (err) {
    tableEmpty('guestTable', 7, 'Error loading guests');
    toast(err.message, 'error');
  }
}

function openAddGuest() {
  APP.editId = null;
  setText('guestMTitle', 'Add New Guest');
  document.getElementById('guestForm').reset();
  openM('guestModal');
}

async function openEditGuest(id) {
  try {
    const { data: g } = await api.getGuest(id);
    APP.editId = id;
    setText('guestMTitle', `Edit — ${g.name}`);
    setVal('gName', g.name); setVal('gPhone', g.phone); setVal('gEmail', g.email || '');
    setVal('gCnic', g.cnic || ''); setVal('gAddress', g.address || '');
    setVal('gCity', g.city || ''); setVal('gNotes', g.notes || '');
    document.getElementById('gVIP').checked = g.isVIP;
    openM('guestModal');
  } catch (err) { toast(err.message, 'error'); }
}

async function saveGuest() {
  if (!validateForm([
    { id:'gName',  label:'Name',  required:true },
    { id:'gPhone', label:'Phone', required:true },
  ])) return;

  const body = {
    name: getVal('gName'), phone: getVal('gPhone'), email: getVal('gEmail'),
    cnic: getVal('gCnic'), address: getVal('gAddress'), city: getVal('gCity'),
    notes: getVal('gNotes'), isVIP: document.getElementById('gVIP').checked,
  };

  setLoading('saveGuestBtn', true);
  try {
    if (APP.editId) { await api.updateGuest(APP.editId, body); toast('Guest updated'); }
    else            { await api.createGuest(body); toast('Guest added'); }
    closeM('guestModal');
    renderGuests();
  } catch (err) { toast(err.message, 'error'); }
  finally { setLoading('saveGuestBtn', false, '<i class="fas fa-save"></i> Save Guest'); }
}

async function delGuest(id, name) {
  if (!await confirm2(`Delete guest "${name}"?`)) return;
  try {
    await api.deleteGuest(id);
    toast(`Guest deleted`, 'warn');
    renderGuests();
  } catch (err) { toast(err.message, 'error'); }
}

async function viewGuest(id) {
  try {
    const { data: g, bookings } = await api.getGuest(id);
    setText('gvName',   g.name);
    setText('gvPhone',  g.phone);
    setText('gvEmail',  g.email || '—');
    setText('gvCnic',   g.cnic || '—');
    setText('gvAddress',g.address || '—');
    setText('gvCity',   g.city || '—');
    setText('gvVisits', g.totalVisits);
    setText('gvSpent',  fmt.currency(g.totalSpent));
    setText('gvNotes',  g.notes || '—');
    const av = document.getElementById('gvAv');
    if (av) av.textContent = fmt.initials(g.name);

    const bkHtml = bookings?.length ? bookings.map(b => `
      <div class="li">
        <div class="li-ico li-ico-gold"><i class="fas fa-bed"></i></div>
        <div class="li-body">
          <div class="li-title">Rm ${b.room?.roomNumber} — ${fmt.currency(b.totalAmount)}</div>
          <div class="li-info">${fmt.date(b.checkIn)} → ${fmt.date(b.checkOut)}</div>
        </div>
        <span class="badge b-${b.status}">${b.status}</span>
      </div>`).join('') : '<p class="text-muted fs12" style="padding:10px 0">No bookings yet</p>';
    setText('gvBookings', bkHtml, true);
    openM('guestViewModal');
  } catch (err) { toast(err.message, 'error'); }
}
