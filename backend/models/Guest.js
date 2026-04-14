const mongoose = require('mongoose');

const guestSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true },
  cnic: { type: String, trim: true },
  email: { type: String, lowercase: true, trim: true },
  address: { type: String },
  city: { type: String },
  nationality: { type: String, default: 'Pakistani' },
  totalVisits: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  notes: { type: String },
  isVIP: { type: Boolean, default: false },
}, { timestamps: true });

// Index for search
guestSchema.index({ name: 'text', phone: 'text', cnic: 'text' });

module.exports = mongoose.model('Guest', guestSchema);
