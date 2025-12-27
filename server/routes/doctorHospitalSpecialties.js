
/**
 * DoctorHospitalSpecialty Routes
 * 
 * CORE routes for managing Doctor + Hospital + Specialty relationships.
 * This is the foundation for all scheduling and appointment logic.
 * 
 * Business Rules:
 * - Doctors practice Specialties ONLY within a Hospital context
 * - A Doctor can work at multiple Hospitals
 * - A Doctor can practice different Specialties at different Hospitals
 * - Each combination can have different prices, schedules, and consultation types
 */
const router = require('express').Router();
const DoctorHospitalSpecialty = require('../models/DoctorHospitalSpecialty');
const HospitalDoctor = require('../models/HospitalDoctor');
const HospitalSpecialty = require('../models/HospitalSpecialty');
const { verifyToken, isAdminOrNhanVien } = require('../middleware/auth');

// Get all doctor-hospital-specialty combinations
router.get('/', async (req, res) => {
  try {
    const { hospitalId, doctorId, specialtyId } = req.query;
    const query = { isActive: true };
    
    if (hospitalId) query.hospitalId = hospitalId;
    if (doctorId) query.doctorId = doctorId;
    if (specialtyId) query.specialtyId = specialtyId;
    
    const combinations = await DoctorHospitalSpecialty.find(query)
      .populate('hospitalId', 'name address')
      .populate('doctorId', 'name avatar title')
      .populate('specialtyId', 'name description')
      .sort({ createdAt: -1 });
    
    res.json(combinations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get doctors by hospital and specialty
router.get('/hospital/:hospitalId/specialty/:specialtyId', async (req, res) => {
  try {
    const combinations = await DoctorHospitalSpecialty.find({
      hospitalId: req.params.hospitalId,
      specialtyId: req.params.specialtyId,
      isActive: true
    })
    .populate('doctorId', 'name avatar title experience')
    .populate('specialtyId', 'name')
    .sort({ isPrimary: -1, price: 1 });
    
    res.json(combinations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Assign a doctor to practice a specialty at a hospital
router.post('/', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const { hospitalId, doctorId, specialtyId, consultationType, price, isPrimary } = req.body;
    
    // VALIDATION: Check if doctor belongs to hospital
    const hospitalDoctor = await HospitalDoctor.findOne({
      hospitalId,
      doctorId,
      isActive: true
    });
    
    if (!hospitalDoctor) {
      return res.status(400).json({ 
        message: 'Doctor must be assigned to hospital before practicing specialties' 
      });
    }
    
    // VALIDATION: Check if hospital supports this specialty
    const hospitalSpecialty = await HospitalSpecialty.findOne({
      hospitalId,
      specialtyId,
      isActive: true
    });
    
    if (!hospitalSpecialty) {
      return res.status(400).json({ 
        message: 'Hospital does not support this specialty. Please assign specialty to hospital first.' 
      });
    }
    
    // Check if already assigned
    const existing = await DoctorHospitalSpecialty.findOne({
      hospitalId,
      doctorId,
      specialtyId
    });
    
    if (existing) {
      return res.status(400).json({ 
        message: 'Doctor already practices this specialty at this hospital' 
      });
    }
    
    const doctorHospitalSpecialty = new DoctorHospitalSpecialty({
      hospitalId,
      doctorId,
      specialtyId,
      consultationType: consultationType || 'both',
      price: price || 0,
      isPrimary: isPrimary || false,
      isActive: true
    });
    
    const saved = await doctorHospitalSpecialty.save();
    const populated = await DoctorHospitalSpecialty.findById(saved._id)
      .populate('hospitalId')
      .populate('doctorId')
      .populate('specialtyId');
    
    res.status(201).json(populated);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ 
        message: 'Doctor already practices this specialty at this hospital' 
      });
    }
    res.status(400).json({ message: err.message });
  }
});

// Update doctor-hospital-specialty
router.put('/:id', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    req.body.updatedAt = new Date();
    const updated = await DoctorHospitalSpecialty.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    )
    .populate('hospitalId')
    .populate('doctorId')
    .populate('specialtyId');
    
    if (!updated) {
      return res.status(404).json({ message: 'Doctor-hospital-specialty not found' });
    }
    
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Remove doctor from practicing specialty at hospital
router.delete('/:id', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const doctorHospitalSpecialty = await DoctorHospitalSpecialty.findById(req.params.id);
    if (!doctorHospitalSpecialty) {
      return res.status(404).json({ message: 'Doctor-hospital-specialty not found' });
    }
    
    // Check if there are active schedules
    const DoctorSchedule = require('../models/DoctorSchedule');
    const hasSchedules = await DoctorSchedule.exists({
      doctorHospitalSpecialtyId: doctorHospitalSpecialty._id,
      isActive: true
    });
    
    if (hasSchedules) {
      return res.status(400).json({ 
        message: 'Cannot remove: doctor has active schedules for this specialty at this hospital' 
      });
    }
    
    await DoctorHospitalSpecialty.findByIdAndDelete(req.params.id);
    res.json({ message: 'Doctor removed from specialty at hospital successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

