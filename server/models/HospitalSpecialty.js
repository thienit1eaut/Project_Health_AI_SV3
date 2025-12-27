
/**
 * HospitalSpecialty Model
 * 
 * Junction table linking Hospitals and Specialties.
 * Defines which specialties are supported by each hospital.
 * 
 * Business Rule: Hospitals define which Specialties they support.
 */
const mongoose = require('mongoose');

const hospitalSpecialtySchema = new mongoose.Schema({
  hospitalId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Hospital', 
    required: true 
  },
  specialtyId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Specialty', 
    required: true 
  },
  description: { type: String }, // Hospital-specific description of the specialty
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  // Compound unique index to prevent duplicate assignments
  // A hospital can only have a specialty assigned once
});

// Compound unique index
hospitalSpecialtySchema.index({ hospitalId: 1, specialtyId: 1 }, { unique: true });

module.exports = mongoose.model('HospitalSpecialty', hospitalSpecialtySchema);

