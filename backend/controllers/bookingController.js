const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Guest = require('../models/Guest');

// @GET /api/bookings
exports.getBookings = async (req, res) => {
  try {
    const { status, date, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (date) {
      const d = new Date(date);
      filter.checkIn = { $gte: d, $lt: new Date(d.getTime() + 86400000) };
    }

    const bookings = await Booking.find(filter)
      .populate('guest', 'name phone cnic')
      .populate('room', 'roomNumber type pricePerNight')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Booking.countDocuments(filter);
    res.json({ success: true, count, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/bookings/:id
exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('guest')
      .populate('room')
      .populate('createdBy', 'name');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });
    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @POST /api/bookings
exports.createBooking = async (req, res) => {
  try {
    const { guestId, roomId, checkIn, checkOut, adults, children, discount, paidAmount, paymentMethod, purpose, notes } = req.body;

    // Get room rate
    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found.' });
    if (room.status === 'occupied') return res.status(400).json({ success: false, message: 'Room is already occupied.' });

    const booking = await Booking.create({
      guest: guestId,
      room: roomId,
      checkIn,
      checkOut,
      adults: adults || 1,
      children: children || 0,
      roomRate: room.pricePerNight,
      discount: discount || 0,
      paidAmount: paidAmount || 0,
      paymentMethod: paymentMethod || 'Cash',
      purpose,
      notes,
      createdBy: req.user._id
    });

    // Set room to occupied
    await Room.findByIdAndUpdate(roomId, { status: 'occupied' });

    // Update guest stats
    await Guest.findByIdAndUpdate(guestId, {
      $inc: { totalVisits: 1, totalSpent: booking.totalAmount }
    });

    const populated = await Booking.findById(booking._id)
      .populate('guest', 'name phone')
      .populate('room', 'roomNumber type');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PUT /api/bookings/:id
exports.updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    }).populate('guest', 'name phone').populate('room', 'roomNumber type');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });
    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PATCH /api/bookings/:id/checkout
exports.checkOut = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    const { paidAmount, paymentMethod } = req.body;

    booking.status = 'completed';
    booking.paidAmount = paidAmount || booking.totalAmount;
    booking.paymentMethod = paymentMethod || booking.paymentMethod;
    booking.paymentStatus = booking.paidAmount >= booking.totalAmount ? 'paid' : 'partial';
    booking.balance = booking.totalAmount - booking.paidAmount;
    await booking.save();

    // Free the room
    await Room.findByIdAndUpdate(booking.room, { status: 'cleaning' });

    res.json({ success: true, data: booking, message: 'Check-out completed.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @POST /api/bookings/:id/extras
exports.addExtra = async (req, res) => {
  try {
    const { description, amount } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    booking.extraCharges.push({ description, amount });
    booking.totalExtras = booking.extraCharges.reduce((s, e) => s + e.amount, 0);
    booking.totalAmount = booking.roomCharges + booking.totalExtras - booking.discount;
    booking.balance = booking.totalAmount - booking.paidAmount;
    await booking.save();

    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @DELETE /api/bookings/:id
exports.deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    // Free the room
    await Room.findByIdAndUpdate(booking.room, { status: 'available' });
    await Booking.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Booking deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/bookings/today
exports.getTodayBookings = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const checkIns  = await Booking.find({ checkIn:  { $gte: today, $lt: tomorrow } }).populate('guest', 'name phone').populate('room', 'roomNumber');
    const checkOuts = await Booking.find({ checkOut: { $gte: today, $lt: tomorrow }, status: 'active' }).populate('guest', 'name phone').populate('room', 'roomNumber');

    res.json({ success: true, checkIns, checkOuts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
