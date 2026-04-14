const express = require('express');
const router  = express.Router();

const authCtrl   = require('../controllers/authController');
const roomCtrl   = require('../controllers/roomController');
const guestCtrl  = require('../controllers/guestController');
const bkCtrl     = require('../controllers/bookingController');
const opsCtrl    = require('../controllers/operationsController');
const repCtrl    = require('../controllers/reportsController');
const { protect, adminOnly } = require('../middleware/auth');

/* ── AUTH ── */
router.post('/auth/login',    authCtrl.login);
router.post('/auth/logout',   protect, authCtrl.logout);
router.get('/auth/me',        protect, authCtrl.getMe);
router.get('/auth/users',     protect, adminOnly, authCtrl.getUsers);
router.post('/auth/register', protect, adminOnly, authCtrl.register);
router.put('/auth/users/:id', protect, adminOnly, authCtrl.updateUser);

/* ── ROOMS ── */
router.get('/rooms/stats',    protect, roomCtrl.getRoomStats);
router.get('/rooms',          protect, roomCtrl.getRooms);
router.get('/rooms/:id',      protect, roomCtrl.getRoom);
router.post('/rooms',         protect, adminOnly, roomCtrl.createRoom);
router.put('/rooms/:id',      protect, adminOnly, roomCtrl.updateRoom);
router.patch('/rooms/:id/status', protect, roomCtrl.updateRoomStatus);
router.delete('/rooms/:id',   protect, adminOnly, roomCtrl.deleteRoom);

/* ── GUESTS ── */
router.get('/guests',         protect, guestCtrl.getGuests);
router.get('/guests/:id',     protect, guestCtrl.getGuest);
router.post('/guests',        protect, guestCtrl.createGuest);
router.put('/guests/:id',     protect, guestCtrl.updateGuest);
router.delete('/guests/:id',  protect, adminOnly, guestCtrl.deleteGuest);

/* ── BOOKINGS ── */
router.get('/bookings/today', protect, bkCtrl.getTodayBookings);
router.get('/bookings',       protect, bkCtrl.getBookings);
router.get('/bookings/:id',   protect, bkCtrl.getBooking);
router.post('/bookings',      protect, bkCtrl.createBooking);
router.put('/bookings/:id',   protect, bkCtrl.updateBooking);
router.patch('/bookings/:id/checkout', protect, bkCtrl.checkOut);
router.post('/bookings/:id/extras',    protect, bkCtrl.addExtra);
router.delete('/bookings/:id', protect, adminOnly, bkCtrl.deleteBooking);

/* ── EXPENSES ── */
router.get('/expenses/summary', protect, opsCtrl.getExpenseSummary);
router.get('/expenses',         protect, opsCtrl.getExpenses);
router.post('/expenses',        protect, opsCtrl.createExpense);
router.put('/expenses/:id',     protect, opsCtrl.updateExpense);
router.delete('/expenses/:id',  protect, adminOnly, opsCtrl.deleteExpense);

/* ── MAINTENANCE ── */
router.get('/maintenance',        protect, opsCtrl.getMaintenance);
router.post('/maintenance',       protect, opsCtrl.createMaintenance);
router.put('/maintenance/:id',    protect, opsCtrl.updateMaintenance);
router.delete('/maintenance/:id', protect, adminOnly, opsCtrl.deleteMaintenance);

/* ── HRM ── */
router.get('/hrm/summary',  protect, opsCtrl.getHRMSummary);
router.get('/hrm',          protect, opsCtrl.getHRM);
router.post('/hrm',         protect, opsCtrl.createHRM);
router.put('/hrm/:id',      protect, opsCtrl.updateHRM);
router.delete('/hrm/:id',   protect, adminOnly, opsCtrl.deleteHRM);

/* ── REPORTS ── */
router.get('/reports/dashboard', protect, repCtrl.getDashboard);
router.get('/reports/monthly',   protect, repCtrl.getMonthlyReport);

module.exports = router;
