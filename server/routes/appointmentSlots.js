
/**
 * AppointmentSlot Routes
 * 
 * Manages individual appointment slots generated from schedules.
 * Slots are the atomic unit for appointment booking.
 */
const router = require('express').Router();
const AppointmentSlot = require('../models/AppointmentSlot');
const DoctorSchedule = require('../models/DoctorSchedule');
const { verifyToken, isAdminOrNhanVien } = require('../middleware/auth');

// Get available slots by hospital + specialty + doctor (public)
router.get('/available', async (req, res) => {
  try {
    const { hospitalId, specialtyId, doctorId, date, consultationType } = req.query;
    
    // Build query through populated schedule -> doctorHospitalSpecialty
    const DoctorHospitalSpecialty = require('../models/DoctorHospitalSpecialty');
    const DoctorSchedule = require('../models/DoctorSchedule');
    
    // Find matching doctor-hospital-specialty combinations
    const dhsQuery = { isActive: true };
    if (hospitalId) dhsQuery.hospitalId = hospitalId;
    if (specialtyId) dhsQuery.specialtyId = specialtyId;
    if (doctorId) dhsQuery.doctorId = doctorId;
    if (consultationType && consultationType !== 'both') {
      dhsQuery.$or = [
        { consultationType: consultationType },
        { consultationType: 'both' }
      ];
    }
    
    const dhsList = await DoctorHospitalSpecialty.find(dhsQuery).select('_id');
    const dhsIds = dhsList.map(d => d._id);
    
    // Find schedules for these combinations
    const schedules = await DoctorSchedule.find({
      doctorHospitalSpecialtyId: { $in: dhsIds },
      isActive: true
    }).select('_id');
    
    const scheduleIds = schedules.map(s => s._id);
    
    // Find available slots
    const slotQuery = {
      scheduleId: { $in: scheduleIds },
      status: 'available'
    };
    
    if (date) slotQuery.date = date;
    
    const slots = await AppointmentSlot.find(slotQuery)
      .populate({
        path: 'scheduleId',
        populate: {
          path: 'doctorHospitalSpecialtyId',
          populate: [
            { path: 'hospitalId', select: 'name address' },
            { path: 'doctorId', select: 'name avatar title' },
            { path: 'specialtyId', select: 'name' }
          ]
        }
      })
      .sort({ date: 1, startTime: 1 });
    
    res.json(slots);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Generate slots from schedule (admin)
router.post('/generate/:scheduleId', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const { startDate, endDate, duration = 30 } = req.body;
    const schedule = await DoctorSchedule.findById(req.params.scheduleId)
      .populate('doctorHospitalSpecialtyId');
    
    if (!schedule || !schedule.isActive) {
      return res.status(404).json({ message: 'Schedule not found or inactive' });
    }
    
    const slots = [];
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dayOfWeek = d.getDay();
      
      // Check if this day matches schedule
      if (dayOfWeek !== schedule.dayOfWeek) continue;
      
      // Check if within effective period
      if (schedule.effectiveFrom && d < schedule.effectiveFrom) continue;
      if (schedule.effectiveTo && d > schedule.effectiveTo) continue;
      
      const dateStr = d.toISOString().split('T')[0];
      
      // Generate slots within schedule time
      const [startHour, startMin] = schedule.startTime.split(':').map(Number);
      const [endHour, endMin] = schedule.endTime.split(':').map(Number);
      
      let currentTime = new Date(d);
      currentTime.setHours(startHour, startMin, 0, 0);
      
      const endTime = new Date(d);
      endTime.setHours(endHour, endMin, 0, 0);
      
      while (currentTime < endTime) {
        const slotStart = currentTime.toTimeString().slice(0, 5);
        const slotEnd = new Date(currentTime.getTime() + duration * 60000).toTimeString().slice(0, 5);
        
        if (new Date(currentTime.getTime() + duration * 60000) > endTime) break;
        
        // Check if slot already exists
        const existing = await AppointmentSlot.findOne({
          scheduleId: schedule._id,
          date: dateStr,
          startTime: slotStart,
          endTime: slotEnd
        });
        
        if (!existing) {
          slots.push({
            scheduleId: schedule._id,
            date: dateStr,
            startTime: slotStart,
            endTime: slotEnd,
            status: 'available'
          });
        }
        
        currentTime = new Date(currentTime.getTime() + duration * 60000);
      }
    }
    
    if (slots.length > 0) {
      await AppointmentSlot.insertMany(slots);
    }
    
    res.json({ message: `Generated ${slots.length} slots`, count: slots.length });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Lock/unlock slot (admin)
router.patch('/:id/lock', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const slot = await AppointmentSlot.findById(req.params.id);
    if (!slot) {
      return res.status(404).json({ message: 'Slot not found' });
    }
    
    if (slot.status === 'booked') {
      return res.status(400).json({ message: 'Cannot lock booked slot' });
    }
    
    slot.status = slot.status === 'locked' ? 'available' : 'locked';
    await slot.save();
    
    res.json(slot);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;

