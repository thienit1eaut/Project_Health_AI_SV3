
/**
 * DoctorSchedule Model
 * 
 * Defines working schedules for doctors practicing specific specialties at hospitals.
 * Linked to DoctorHospitalSpecialty (not directly to Doctor).
 * 
 * Business Rule: Scheduling MUST be linked to Doctor + Hospital + Specialty.
 */
const mongoose = require('mongoose');

const doctorScheduleSchema = new mongoose.Schema({
  doctorHospitalSpecialtyId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'DoctorHospitalSpecialty', 
    required: true 
  },
  dayOfWeek: { 
    type: Number, 
    required: true, 
    min: 0, 
    max: 6 // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  },
  startTime: { type: String, required: true }, // Format: "HH:mm" (e.g., "08:00")
  endTime: { type: String, required: true }, // Format: "HH:mm" (e.g., "17:00")
  effectiveFrom: { type: Date, default: Date.now },
  effectiveTo: { type: Date }, // null = ongoing
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  // Index for efficient querying
});

// Index for finding schedules by doctor-hospital-specialty and day
doctorScheduleSchema.index({ doctorHospitalSpecialtyId: 1, dayOfWeek: 1 });
doctorScheduleSchema.index({ isActive: 1, effectiveFrom: 1, effectiveTo: 1 });

module.exports = mongoose.model('DoctorSchedule', doctorScheduleSchema);

