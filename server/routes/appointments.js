
const router = require('express').Router();
const Appointment = require('../models/Appointment');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Đặt lịch hẹn (User login)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { slotId, patientName, phone, email, gender, reason } = req.body;
    
    if (!slotId) {
      return res.status(400).json({ message: 'slotId is required' });
    }
    
    // Validate slot exists and is available
    const AppointmentSlot = require('../models/AppointmentSlot');
    const slot = await AppointmentSlot.findById(slotId)
      .populate({
        path: 'scheduleId',
        populate: {
          path: 'doctorHospitalSpecialtyId',
          populate: [
            { path: 'doctorId', select: 'name' },
            { path: 'hospitalId', select: 'name' },
            { path: 'specialtyId', select: 'name' }
          ]
        }
      });
    
    if (!slot) {
      return res.status(404).json({ message: 'Slot not found' });
    }
    
    if (slot.status !== 'available') {
      return res.status(400).json({ message: 'Slot is not available' });
    }
    
    // Create appointment
    const appointment = new Appointment({
      userId: req.user._id,
      slotId,
      patientName,
      phone,
      email,
      gender,
      reason,
      date: slot.date,
      time: slot.startTime,
      type: slot.scheduleId?.doctorHospitalSpecialtyId?.consultationType === 'online' 
        ? 'Tư vấn từ xa (Telehealth)' 
        : 'Tại cơ sở',
      doctorName: slot.scheduleId?.doctorHospitalSpecialtyId?.doctorId?.name || '',
      hospitalName: slot.scheduleId?.doctorHospitalSpecialtyId?.hospitalId?.name || '',
      specialtyName: slot.scheduleId?.doctorHospitalSpecialtyId?.specialtyId?.name || '',
      status: 'Chờ xác nhận'
    });
    
    const savedAppt = await appointment.save();
    
    // Update slot status
    await AppointmentSlot.findByIdAndUpdate(slotId, {
      status: 'booked',
      appointmentId: savedAppt._id
    });
    
    const populated = await Appointment.findById(savedAppt._id)
      .populate('userId', 'name email')
      .populate({
        path: 'slotId',
        populate: {
          path: 'scheduleId',
          populate: {
            path: 'doctorHospitalSpecialtyId',
            populate: [
              { path: 'doctorId', select: 'name avatar' },
              { path: 'hospitalId', select: 'name address' },
              { path: 'specialtyId', select: 'name' }
            ]
          }
        }
      });
    
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Lấy lịch hẹn của User đang đăng nhập
router.get('/my-appointments', verifyToken, async (req, res) => {
  try {
    const appointments = await Appointment.find({ userId: req.user._id })
      .populate({
        path: 'slotId',
        populate: {
          path: 'scheduleId',
          populate: {
            path: 'doctorHospitalSpecialtyId',
            populate: [
              { path: 'doctorId', select: 'name avatar title' },
              { path: 'hospitalId', select: 'name address' },
              { path: 'specialtyId', select: 'name' }
            ]
          }
        }
      })
      .sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Lấy tất cả lịch hẹn (Admin)
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('userId', 'name email phone')
      .populate({
        path: 'slotId',
        populate: {
          path: 'scheduleId',
          populate: {
            path: 'doctorHospitalSpecialtyId',
            populate: [
              { path: 'doctorId', select: 'name avatar title' },
              { path: 'hospitalId', select: 'name address' },
              { path: 'specialtyId', select: 'name' }
            ]
          }
        }
      })
      .sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cập nhật trạng thái lịch hẹn (Admin/User hủy)
router.patch('/:id', verifyToken, async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    // Check ownership if user (not admin)
    if (appointment.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const updated = await Appointment.findByIdAndUpdate(
      req.params.id, 
      { status, updatedAt: new Date() }, 
      { new: true }
    )
    .populate('userId', 'name email')
    .populate({
      path: 'slotId',
      populate: {
        path: 'scheduleId',
        populate: {
          path: 'doctorHospitalSpecialtyId',
          populate: [
            { path: 'doctorId', select: 'name' },
            { path: 'hospitalId', select: 'name' },
            { path: 'specialtyId', select: 'name' }
          ]
        }
      }
    });
    
    // If cancelled, free the slot
    if (status === 'Đã hủy' && updated.slotId) {
      const AppointmentSlot = require('../models/AppointmentSlot');
      await AppointmentSlot.findByIdAndUpdate(updated.slotId._id, {
        status: 'available',
        appointmentId: null
      });
    }
    
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
