const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema({
  instructorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  service: { type: String, default: 'General Session' },
  mode: { type: String, default: 'Online' },
  status: { type: String, enum: ['available', 'booked'], default: 'available' }
}, { timestamps: true });

module.exports = mongoose.model('Availability', availabilitySchema);
