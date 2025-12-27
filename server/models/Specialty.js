
/**
 * Specialty Model
 * 
 * Base model for medical specialties (e.g., Cardiology, Dermatology).
 * Specialties are independent entities that can be assigned to hospitals.
 */
const mongoose = require('mongoose');

const specialtySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  icon: { type: String },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Specialty', specialtySchema);
