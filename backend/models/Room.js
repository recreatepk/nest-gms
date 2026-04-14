const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true, trim: true },
  type: {
    type: String,
    enum: ['Classic Single', 'Classic Double/Twin', 'Business Single', 'Business Double/Twin'],
    required: true
  },
  floor: { type: String, required: true },
  capacity: { type: Number, default: 1 },
  pricePerNight: { type: Number, required: true },
  status: {
    type: String,
    enum: ['available', 'occupied', 'cleaning', 'maintenance'],
    default: 'available'
  },
  isSuite: { type: Boolean, default: false }, // 3-bedroom suites
  amenities: [{ type: String }],
  notes: { type: String },
}, { timestamps: true });

// Virtual: display name
roomSchema.virtual('displayName').get(function() {
  return `Room ${this.roomNumber} (${this.type})`;
});

module.exports = mongoose.model('Room', roomSchema);
