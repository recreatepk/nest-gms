/* =====================================================
   NEST GMS — API Client
   All calls to the backend REST API
   ===================================================== */

const API_BASE = '/api';

// ── HTTP helper ──
async function http(method, url, body = null) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  const token = localStorage.getItem('nest_token');
  if (token) opts.headers['Authorization'] = `Bearer ${token}`;
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${API_BASE}${url}`, opts);
  const data = await res.json();

  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

const api = {
  get:    (url)         => http('GET',    url),
  post:   (url, body)   => http('POST',   url, body),
  put:    (url, body)   => http('PUT',    url, body),
  patch:  (url, body)   => http('PATCH',  url, body),
  delete: (url)         => http('DELETE', url),

  /* AUTH */
  login:      (d) => api.post('/auth/login', d),
  logout:     ()  => api.post('/auth/logout'),
  me:         ()  => api.get('/auth/me'),
  getUsers:   ()  => api.get('/auth/users'),
  createUser: (d) => api.post('/auth/register', d),
  updateUser: (id,d) => api.put(`/auth/users/${id}`, d),

  /* ROOMS */
  getRooms:       (q='') => api.get(`/rooms${q}`),
  getRoom:        (id)   => api.get(`/rooms/${id}`),
  createRoom:     (d)    => api.post('/rooms', d),
  updateRoom:     (id,d) => api.put(`/rooms/${id}`, d),
  updateRoomStatus:(id,s)=> api.patch(`/rooms/${id}/status`, { status:s }),
  deleteRoom:     (id)   => api.delete(`/rooms/${id}`),
  getRoomStats:   ()     => api.get('/rooms/stats'),

  /* GUESTS */
  getGuests:   (q='') => api.get(`/guests${q}`),
  getGuest:    (id)   => api.get(`/guests/${id}`),
  createGuest: (d)    => api.post('/guests', d),
  updateGuest: (id,d) => api.put(`/guests/${id}`, d),
  deleteGuest: (id)   => api.delete(`/guests/${id}`),

  /* BOOKINGS */
  getBookings:    (q='') => api.get(`/bookings${q}`),
  getBooking:     (id)   => api.get(`/bookings/${id}`),
  getTodayBk:     ()     => api.get('/bookings/today'),
  createBooking:  (d)    => api.post('/bookings', d),
  updateBooking:  (id,d) => api.put(`/bookings/${id}`, d),
  checkOut:       (id,d) => api.patch(`/bookings/${id}/checkout`, d),
  addExtra:       (id,d) => api.post(`/bookings/${id}/extras`, d),
  deleteBooking:  (id)   => api.delete(`/bookings/${id}`),

  /* EXPENSES */
  getExpenses:    (q='') => api.get(`/expenses${q}`),
  createExpense:  (d)    => api.post('/expenses', d),
  updateExpense:  (id,d) => api.put(`/expenses/${id}`, d),
  deleteExpense:  (id)   => api.delete(`/expenses/${id}`),
  getExpSummary:  (q='') => api.get(`/expenses/summary${q}`),

  /* MAINTENANCE */
  getMaintenance:    (q='') => api.get(`/maintenance${q}`),
  createMaintenance: (d)    => api.post('/maintenance', d),
  updateMaintenance: (id,d) => api.put(`/maintenance/${id}`, d),
  deleteMaintenance: (id)   => api.delete(`/maintenance/${id}`),

  /* HRM */
  getHRM:     (q='') => api.get(`/hrm${q}`),
  createHRM:  (d)    => api.post('/hrm', d),
  updateHRM:  (id,d) => api.put(`/hrm/${id}`, d),
  deleteHRM:  (id)   => api.delete(`/hrm/${id}`),
  getHRMSum:  (q='') => api.get(`/hrm/summary${q}`),

  /* REPORTS */
  getDashboard: ()     => api.get('/reports/dashboard'),
  getMonthly:   (year) => api.get(`/reports/monthly?year=${year}`),
};

window.api = api;
