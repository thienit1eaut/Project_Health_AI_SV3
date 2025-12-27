
/**
 * DoctorSchedule Routes
 * 
 * Manages schedules for doctors practicing specific specialties at hospitals.
 * Linked to DoctorHospitalSpecialty (not directly to Doctor).
 */
const router = require('express').Router();
const DoctorSchedule = require('../models/DoctorSchedule');
const DoctorHospitalSpecialty = require('../models/DoctorHospitalSpecialty');
const { verifyToken, isAdminOrNhanVien } = require('../middleware/auth');

// Get schedules by doctor-hospital-specialty
router.get('/doctor-hospital-specialty/:dhsId', async (req, res) => {
  try {
    const schedules = await DoctorSchedule.find({
      doctorHospitalSpecialtyId: req.params.dhsId,
      isActive: true
    })
    .populate('doctorHospitalSpecialtyId')
    .sort({ dayOfWeek: 1, startTime: 1 });
    
    res.json(schedules);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create schedule
router.post('/', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const { doctorHospitalSpecialtyId, dayOfWeek, startTime, endTime, effectiveFrom, effectiveTo } = req.body;
    
    // Validate doctor-hospital-specialty exists
    const dhs = await DoctorHospitalSpecialty.findById(doctorHospitalSpecialtyId);
    if (!dhs || !dhs.isActive) {
      return res.status(404).json({ 
        message: 'Doctor-hospital-specialty combination not found or inactive' 
      });
    }
    
    // Validate time
    if (startTime >= endTime) {
      return res.status(400).json({ message: 'End time must be after start time' });
    }
    
    // Check for conflicts (same day, overlapping time)
    const conflicting = await DoctorSchedule.findOne({
      doctorHospitalSpecialtyId,
      dayOfWeek,
      isActive: true,
      $or: [
        {
          startTime: { $lt: endTime },
          endTime: { $gt: startTime }
        }
      ]
    });
    
    if (conflicting) {
      return res.status(400).json({ 
        message: 'Schedule conflict: overlapping time slot exists' 
      });
    }
    
    const schedule = new DoctorSchedule({
      doctorHospitalSpecialtyId,
      dayOfWeek,
      startTime,
      endTime,
      effectiveFrom: effectiveFrom || new Date(),
      effectiveTo: effectiveTo || null,
      isActive: true
    });
    
    const saved = await schedule.save();
    const populated = await DoctorSchedule.findById(saved._id)
      .populate('doctorHospitalSpecialtyId');
    
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update schedule
router.put('/:id', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const schedule = await DoctorSchedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }
    
    // Check if schedule has booked slots
    const AppointmentSlot = require('../models/AppointmentSlot');
    const hasBookedSlots = await AppointmentSlot.exists({
      scheduleId: schedule._id,
      status: 'booked'
    });
    
    if (hasBookedSlots) {
      return res.status(400).json({ 
        message: 'Cannot modify schedule with booked slots. Deactivate and create new schedule instead.' 
      });
    }
    
    req.body.updatedAt = new Date();
    const updated = await DoctorSchedule.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    )
    .populate('doctorHospitalSpecialtyId');
    
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete schedule
router.delete('/:id', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const schedule = await DoctorSchedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }
    
    // Check if schedule has booked slots
    const AppointmentSlot = require('../models/AppointmentSlot');
    const hasBookedSlots = await AppointmentSlot.exists({
      scheduleId: schedule._id,
      status: 'booked'
    });
    
    if (hasBookedSlots) {
      return res.status(400).json({ 
        message: 'Cannot delete schedule with booked slots' 
      });
    }
    
    // Delete available slots
    await AppointmentSlot.deleteMany({
      scheduleId: schedule._id,
      status: 'available'
    });
    
    await DoctorSchedule.findByIdAndDelete(req.params.id);
    res.json({ message: 'Schedule deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

