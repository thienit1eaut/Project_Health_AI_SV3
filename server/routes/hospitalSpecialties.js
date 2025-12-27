
/**
 * HospitalSpecialty Routes
 * 
 * Manages the relationship between Hospitals and Specialties.
 * Business Rule: Hospitals define which Specialties they support.
 */
const router = require('express').Router();
const HospitalSpecialty = require('../models/HospitalSpecialty');
const Hospital = require('../models/Hospital');
const Specialty = require('../models/Specialty');
const { verifyToken, isAdminOrNhanVien } = require('../middleware/auth');

// Get all specialties of a hospital
router.get('/hospital/:hospitalId', async (req, res) => {
  try {
    const specialties = await HospitalSpecialty.find({ 
      hospitalId: req.params.hospitalId,
      isActive: true 
    })
    .populate('specialtyId', 'name description icon')
    .populate('hospitalId', 'name');
    
    res.json(specialties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Assign a specialty to a hospital
router.post('/', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const { hospitalId, specialtyId, description } = req.body;
    
    // Validate hospital exists
    const hospital = await Hospital.findById(hospitalId);
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }
    
    // Validate specialty exists
    const specialty = await Specialty.findById(specialtyId);
    if (!specialty) {
      return res.status(404).json({ message: 'Specialty not found' });
    }
    
    // Check if already assigned
    const existing = await HospitalSpecialty.findOne({ hospitalId, specialtyId });
    if (existing) {
      return res.status(400).json({ message: 'Specialty already assigned to this hospital' });
    }
    
    const hospitalSpecialty = new HospitalSpecialty({
      hospitalId,
      specialtyId,
      description,
      isActive: true
    });
    
    const saved = await hospitalSpecialty.save();
    const populated = await HospitalSpecialty.findById(saved._id)
      .populate('specialtyId')
      .populate('hospitalId');
    
    res.status(201).json(populated);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Specialty already assigned to this hospital' });
    }
    res.status(400).json({ message: err.message });
  }
});

// Update hospital specialty
router.put('/:id', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    req.body.updatedAt = new Date();
    const updated = await HospitalSpecialty.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    )
    .populate('specialtyId')
    .populate('hospitalId');
    
    if (!updated) {
      return res.status(404).json({ message: 'Hospital specialty not found' });
    }
    
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Remove specialty from hospital
router.delete('/:id', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const hospitalSpecialty = await HospitalSpecialty.findById(req.params.id);
    if (!hospitalSpecialty) {
      return res.status(404).json({ message: 'Hospital specialty not found' });
    }
    
    // Check if any doctors are practicing this specialty at this hospital
    const DoctorHospitalSpecialty = require('../models/DoctorHospitalSpecialty');
    const hasDoctors = await DoctorHospitalSpecialty.exists({
      hospitalId: hospitalSpecialty.hospitalId,
      specialtyId: hospitalSpecialty.specialtyId,
      isActive: true
    });
    
    if (hasDoctors) {
      return res.status(400).json({ 
        message: 'Cannot remove specialty: doctors are still practicing it at this hospital' 
      });
    }
    
    await HospitalSpecialty.findByIdAndDelete(req.params.id);
    res.json({ message: 'Specialty removed from hospital successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

