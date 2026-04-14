const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Guest = require('../models/Guest');
const { Expense, Maintenance, HRM } = require('../models/Operations');

// @GET /api/reports/dashboard
exports.getDashboard = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd   = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);

    // Room stats
    const [totalRooms, roomStats] = await Promise.all([
      Room.countDocuments(),
      Room.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
    ]);

    // Today's bookings
    const todayBookings = await Booking.countDocuments({ checkIn: { $gte: today, $lt: tomorrow } });
    const todayCheckouts = await Booking.countDocuments({ checkOut: { $gte: today, $lt: tomorrow }, status: 'active' });

    // Today revenue (completed today)
    const todayRevAgg = await Booking.aggregate([
      { $match: { checkIn: { $gte: today, $lt: tomorrow } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const todayRevenue = todayRevAgg[0]?.total || 0;

    // Monthly revenue
    const monthRevAgg = await Booking.aggregate([
      { $match: { checkIn: { $gte: monthStart, $lte: monthEnd } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const monthRevenue = monthRevAgg[0]?.total || 0;

    // Monthly expenses
    const [expTotal, maintTotal, hrmTotal] = await Promise.all([
      Expense.aggregate([{ $match: { date: { $gte: monthStart, $lte: monthEnd } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Maintenance.aggregate([{ $match: { date: { $gte: monthStart, $lte: monthEnd } } }, { $group: { _id: null, total: { $sum: '$cost' } } }]),
      HRM.aggregate([{ $match: { date: { $gte: monthStart, $lte: monthEnd } } }, { $group: { _id: null, total: { $sum: '$amount' } } }])
    ]);
    const monthExpenses = (expTotal[0]?.total || 0) + (maintTotal[0]?.total || 0) + (hrmTotal[0]?.total || 0);

    // Guest count
    const totalGuests = await Guest.countDocuments();
    const activeBookings = await Booking.countDocuments({ status: 'active' });

    // Occupancy rate
    const occupied = roomStats.find(r => r._id === 'occupied')?.count || 0;
    const occupancyRate = totalRooms > 0 ? Math.round((occupied / totalRooms) * 100) : 0;

    res.json({
      success: true,
      data: {
        rooms: { total: totalRooms, stats: roomStats, occupancyRate },
        bookings: { today: todayBookings, todayCheckouts, active: activeBookings },
        revenue: { today: todayRevenue, month: monthRevenue, profit: monthRevenue - monthExpenses },
        expenses: { month: monthExpenses },
        guests: { total: totalGuests }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/reports/monthly
exports.getMonthlyReport = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    const revenueByMonth = await Booking.aggregate([
      { $match: { checkIn: { $gte: new Date(`${year}-01-01`), $lte: new Date(`${year}-12-31`) } } },
      { $group: { _id: { month: { $month: '$checkIn' } }, revenue: { $sum: '$totalAmount' }, bookings: { $sum: 1 } } },
      { $sort: { '_id.month': 1 } }
    ]);

    const expensesByMonth = await Expense.aggregate([
      { $match: { date: { $gte: new Date(`${year}-01-01`), $lte: new Date(`${year}-12-31`) } } },
      { $group: { _id: { month: { $month: '$date' } }, total: { $sum: '$amount' } } }
    ]);

    res.json({ success: true, data: { revenueByMonth, expensesByMonth, year } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
