
/**
 * HospitalDoctor Model
 * 
 * Junction table linking Doctors and Hospitals.
 * Defines which doctors work at which hospitals.
 * 
 * Business Rule: Doctors MUST belong to Hospitals (no independent doctors).
 */
const mongoose = require('mongoose');

const hospitalDoctorSchema = new mongoose.Schema({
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
  role: { 
    type: String, 
    enum: ['primary', 'collaborator'], 
    default: 'primary' 
  },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  // Compound unique index to prevent duplicate assignments
});

// Compound unique index
hospitalDoctorSchema.index({ hospitalId: 1, doctorId: 1 }, { unique: true });

module.exports = mongoose.model('HospitalDoctor', hospitalDoctorSchema);

