
/**
 * Doctor Model
 * 
 * Base model for doctors.
 * 
 * Business Rule: Doctors MUST belong to Hospitals (no independent doctors).
 * Hospital relationships are managed through HospitalDoctor junction table.
 * Specialty relationships are managed through DoctorHospitalSpecialty junction table.
 */
const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  // Basic Information
  name: { type: String, required: true },
  avatar: { type: String },
  gender: { type: String, enum: ['Nam', 'Nữ', 'Khác'] },
  title: { type: String }, // Học vị: BS, TS, PGS, GS...
  experience: { type: Number, default: 0 },
  introduction: { type: String },
  languages: [{ type: String }], // Supported languages
  status: { type: String, enum: ['active', 'inactive', 'suspended'], default: 'active' },
  
  // Contact Information
  email: { type: String, unique: true, sparse: true }, // For login
  phone: { type: String },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Link to user account
  
  // Metadata
  isPublic: { type: Boolean, default: true }, // Public visibility
  rating: { type: Number, default: 5.0 },
  reviewCount: { type: Number, default: 0 },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  // Note: Hospital and Specialty relationships are managed through junction tables:
  // - HospitalDoctor: links doctors to hospitals
  // - DoctorHospitalSpecialty: links doctors to specialties within hospital context
});

module.exports = mongoose.model('Doctor', doctorSchema);
