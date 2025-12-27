
/**
 * Hospital Model
 * 
 * Base model for medical facilities (hospitals, clinics, labs, centers).
 * 
 * Business Rules:
 * - Hospitals define which Specialties they support (via HospitalSpecialty)
 * - Doctors belong to Hospitals (via HospitalDoctor)
 * - Doctors practice Specialties within Hospital context (via DoctorHospitalSpecialty)
 */
const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema({
  // Basic Information
  name: { type: String, required: true },
  type: { type: String, enum: ['hospital', 'clinic', 'lab', 'center'], default: 'clinic' },
  logo: { type: String },
  images: [{ type: String }],
  description: { type: String },
  
  // Address & Contact
  address: { type: String, required: true },
  district: { type: String },
  province: { type: String },
  city: { type: String },
  location: {
    lat: { type: Number },
    lng: { type: Number }
  },
  phone: { type: String },
  email: { type: String },
  
  // Status
  status: { type: String, enum: ['active', 'inactive', 'suspended'], default: 'active' },
  isPublic: { type: Boolean, default: true },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  // Note: Relationships are managed through junction tables:
  // - HospitalSpecialty: defines which specialties this hospital supports
  // - HospitalDoctor: defines which doctors work at this hospital
  // - DoctorHospitalSpecialty: defines which doctors practice which specialties at this hospital
});

module.exports = mongoose.model('Hospital', hospitalSchema);

