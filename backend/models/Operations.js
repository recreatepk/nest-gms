const mongoose = require('mongoose');

/* ── EXPENSE ── */
const expenseSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ['guest', 'general'],
    required: true
  },
  subcategory: { type: String, required: true },
  amount: { type: Number, required: true, min: 0 },
  date: { type: Date, required: true, default: Date.now },
  notes: { type: String },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  bookingRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' }, // optional link
}, { timestamps: true });

/* ── MAINTENANCE ── */
const maintenanceSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['AC Repair', 'Camera Repair', 'Light Repair', 'Lift Maintenance',
           'New Purchase', 'Electrician', 'Plumber', 'Painting', 'Furniture', 'Other'],
    required: true
  },
  description: { type: String, required: true },
  cost: { type: Number, default: 0 },
  vendor: { type: String },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed'],
    default: 'pending'
  },
  date: { type: Date, required: true, default: Date.now },
  completedDate: { type: Date },
  roomRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
  notes: { type: String },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

/* ── HRM ── */
const hrmSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ['Staff Salary', 'Rent', 'Utility Bills', 'Grocery Bill', 'Other'],
    required: true
  },
  name: { type: String, required: true }, // Staff name / description
  amount: { type: Number, required: true, min: 0 },
  month: { type: String, required: true }, // "April 2025"
  date: { type: Date, required: true, default: Date.now },
  paymentMethod: { type: String, default: 'Cash' },
  notes: { type: String },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports.Expense = mongoose.model('Expense', expenseSchema);
module.exports.Maintenance = mongoose.model('Maintenance', maintenanceSchema);
module.exports.HRM = mongoose.model('HRM', hrmSchema);
