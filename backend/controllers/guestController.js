const Guest = require('../models/Guest');
const Booking = require('../models/Booking');

// @GET /api/guests
exports.getGuests = async (req, res) => {
  try {
    const { search, page = 1, limit = 50 } = req.query;
    let filter = {};

    if (search) {
      filter = { $or: [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { cnic: { $regex: search, $options: 'i' } }
      ]};
    }

    const guests = await Guest.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Guest.countDocuments(filter);
    res.json({ success: true, count, data: guests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/guests/:id
exports.getGuest = async (req, res) => {
  try {
    const guest = await Guest.findById(req.params.id);
    if (!guest) return res.status(404).json({ success: false, message: 'Guest not found.' });

    // Get booking history
    const bookings = await Booking.find({ guest: req.params.id })
      .populate('room', 'roomNumber type')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ success: true, data: guest, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @POST /api/guests
exports.createGuest = async (req, res) => {
  try {
    const guest = await Guest.create(req.body);
    res.status(201).json({ success: true, data: guest });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PUT /api/guests/:id
exports.updateGuest = async (req, res) => {
  try {
    const guest = await Guest.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!guest) return res.status(404).json({ success: false, message: 'Guest not found.' });
    res.json({ success: true, data: guest });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @DELETE /api/guests/:id
exports.deleteGuest = async (req, res) => {
  try {
    await Guest.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Guest deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
