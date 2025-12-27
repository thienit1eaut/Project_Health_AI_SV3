
/**
 * AppointmentSlot Model
 * 
 * Individual time slots available for booking.
 * Generated from DoctorSchedule and linked to Schedule.
 * 
 * Business Rule: Slots are the atomic unit for appointment booking.
 */
const mongoose = require('mongoose');

const appointmentSlotSchema = new mongoose.Schema({
  scheduleId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'DoctorSchedule', 
    required: true 
  },
  date: { type: String, required: true }, // Format: "YYYY-MM-DD"
  startTime: { type: String, required: true }, // Format: "HH:mm"
  endTime: { type: String, required: true }, // Format: "HH:mm"
  status: { 
    type: String, 
    enum: ['available', 'booked', 'locked'], 
    default: 'available' 
  },
  appointmentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Appointment' 
  }, // Set when booked
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  // Indexes for efficient querying
});

// Compound index for finding available slots
appointmentSlotSchema.index({ scheduleId: 1, date: 1, status: 1 });
appointmentSlotSchema.index({ date: 1, status: 1 });
appointmentSlotSchema.index({ appointmentId: 1 });

module.exports = mongoose.model('AppointmentSlot', appointmentSlotSchema);

