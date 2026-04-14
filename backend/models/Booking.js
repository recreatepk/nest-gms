const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingNumber: { type: String, unique: true },
  guest: { type: mongoose.Schema.Types.ObjectId, ref: 'Guest', required: true },
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  nights: { type: Number },
  adults: { type: Number, default: 1 },
  children: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled', 'no-show'],
    default: 'active'
  },
  roomRate: { type: Number, required: true },
  roomCharges: { type: Number, default: 0 },
  extraCharges: [{
    description: String,
    amount: Number,
    date: { type: Date, default: Date.now }
  }],
  totalExtras: { type: Number, default: 0 },
  totalAmount: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  paidAmount: { type: Number, default: 0 },
  balance: { type: Number, default: 0 },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'Card', 'Online', 'Bank Transfer', 'JazzCash', 'EasyPaisa'],
    default: 'Cash'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'partial', 'paid'],
    default: 'pending'
  },
  purpose: { type: String }, // Business, Tourism, Medical, etc.
  notes: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

// Auto-generate booking number
bookingSchema.pre('save', async function(next) {
  if (!this.bookingNumber) {
    const count = await mongoose.model('Booking').countDocuments();
    this.bookingNumber = `BK-${String(count + 1).padStart(4, '0')}`;
  }
  // Calculate nights
  if (this.checkIn && this.checkOut) {
    this.nights = Math.ceil((new Date(this.checkOut) - new Date(this.checkIn)) / 86400000);
  }
  // Calculate totals
  this.roomCharges = this.roomRate * (this.nights || 1);
  this.totalExtras = this.extraCharges.reduce((s, e) => s + e.amount, 0);
  this.totalAmount = this.roomCharges + this.totalExtras - this.discount;
  this.balance = this.totalAmount - this.paidAmount;
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
