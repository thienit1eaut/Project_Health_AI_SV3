
/**
 * DoctorHospitalSpecialty Model
 * 
 * CORE junction table that links Doctor + Hospital + Specialty.
 * This is the foundation for all scheduling and appointment logic.
 * 
 * Business Rules:
 * - Doctors practice Specialties ONLY within a Hospital context
 * - A Doctor can work at multiple Hospitals
 * - A Doctor can practice different Specialties at different Hospitals
 * - Each combination can have different prices, schedules, and consultation types
 */
const mongoose = require('mongoose');

const doctorHospitalSpecialtySchema = new mongoose.Schema({
  hospitalId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Hospital', 
    required: true 
  },
  doctorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Doctor', 
    required: true 
  },
  specialtyId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Specialty', 
    required: true 
  },
  consultationType: { 
    type: String, 
    enum: ['offline', 'online', 'both'], 
    default: 'both' 
  },
  price: { type: Number, required: true },
  isPrimary: { type: Boolean, default: false }, // Is this the primary specialty for this doctor at this hospital?
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  // Compound unique index: A doctor can only practice a specialty once per hospital
});

// Compound unique index: doctor + hospital + specialty must be unique
doctorHospitalSpecialtySchema.index(
  { hospitalId: 1, doctorId: 1, specialtyId: 1 }, 
  { unique: true }
);

module.exports = mongoose.model('DoctorHospitalSpecialty', doctorHospitalSpecialtySchema);

