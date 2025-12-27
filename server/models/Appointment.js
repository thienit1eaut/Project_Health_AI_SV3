
/**
 * Appointment Model
 * 
 * Links to AppointmentSlot (not directly to Doctor).
 * This ensures appointments are always linked to Doctor + Hospital + Specialty context.
 */
const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  slotId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'AppointmentSlot', 
    required: true 
  },
  // Snapshot data for display (denormalized for performance)
  doctorName: { type: String },
  hospitalName: { type: String },
  specialtyName: { type: String },
  patientName: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  gender: { type: String },
  date: { type: String, required: true }, // Format YYYY-MM-DD
  time: { type: String, required: true },
  type: { type: String, enum: ['Tại cơ sở', 'Tư vấn từ xa (Telehealth)'], default: 'Tại cơ sở' },
  status: { 
    type: String, 
    enum: ['Chờ xác nhận', 'Đã xác nhận', 'Đã khám', 'Đã hủy', 'Bị lỡ'], 
    default: 'Chờ xác nhận' 
  },
  reason: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  // Index for efficient querying
});

appointmentSchema.index({ userId: 1, createdAt: -1 });
appointmentSchema.index({ slotId: 1 });
appointmentSchema.index({ status: 1, date: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
