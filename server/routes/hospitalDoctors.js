
/**
 * HospitalDoctor Routes
 * 
 * Manages the relationship between Hospitals and Doctors.
 * Business Rule: Doctors MUST belong to Hospitals (no independent doctors).
 */
const router = require('express').Router();
const HospitalDoctor = require('../models/HospitalDoctor');
const Hospital = require('../models/Hospital');
const Doctor = require('../models/Doctor');
const { verifyToken, isAdminOrNhanVien } = require('../middleware/auth');

// Get all doctors of a hospital
router.get('/hospital/:hospitalId', async (req, res) => {
  try {
    const doctors = await HospitalDoctor.find({ 
      hospitalId: req.params.hospitalId,
      isActive: true 
    })
    .populate('doctorId', 'name avatar title experience')
    .populate('hospitalId', 'name');
    
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all hospitals of a doctor
router.get('/doctor/:doctorId', async (req, res) => {
  try {
    const hospitals = await HospitalDoctor.find({ 
      doctorId: req.params.doctorId,
      isActive: true 
    })
    .populate('hospitalId', 'name address type')
    .populate('doctorId', 'name');
    
    res.json(hospitals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Assign a doctor to a hospital
router.post('/', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const { hospitalId, doctorId, role } = req.body;
    
    // Validate hospital exists
    const hospital = await Hospital.findById(hospitalId);
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }
    
    // Validate doctor exists
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    
    // Check if already assigned
    const existing = await HospitalDoctor.findOne({ hospitalId, doctorId });
    if (existing) {
      return res.status(400).json({ message: 'Doctor already assigned to this hospital' });
    }
    
    const hospitalDoctor = new HospitalDoctor({
      hospitalId,
      doctorId,
      role: role || 'primary',
      isActive: true
    });
    
    const saved = await hospitalDoctor.save();
    const populated = await HospitalDoctor.findById(saved._id)
      .populate('doctorId')
      .populate('hospitalId');
    
    res.status(201).json(populated);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Doctor already assigned to this hospital' });
    }
    res.status(400).json({ message: err.message });
  }
});

// Update hospital doctor relationship
router.put('/:id', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    req.body.updatedAt = new Date();
    const updated = await HospitalDoctor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    )
    .populate('doctorId')
    .populate('hospitalId');
    
    if (!updated) {
      return res.status(404).json({ message: 'Hospital doctor not found' });
    }
    
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Remove doctor from hospital
router.delete('/:id', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const hospitalDoctor = await HospitalDoctor.findById(req.params.id);
    if (!hospitalDoctor) {
      return res.status(404).json({ message: 'Hospital doctor not found' });
    }
    
    // Check if doctor has active specialties at this hospital
    const DoctorHospitalSpecialty = require('../models/DoctorHospitalSpecialty');
    const hasSpecialties = await DoctorHospitalSpecialty.exists({
      hospitalId: hospitalDoctor.hospitalId,
      doctorId: hospitalDoctor.doctorId,
      isActive: true
    });
    
    if (hasSpecialties) {
      return res.status(400).json({ 
        message: 'Cannot remove doctor: doctor is still practicing specialties at this hospital' 
      });
    }
    
    await HospitalDoctor.findByIdAndDelete(req.params.id);
    res.json({ message: 'Doctor removed from hospital successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

