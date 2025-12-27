
const router = require('express').Router();
const Slot = require('../models/Slot');
const Appointment = require('../models/Appointment');
const { verifyToken, isAdminOrNhanVien } = require('../middleware/auth');

// Lấy slot theo bác sĩ và ngày
router.get('/', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const { doctorId, hospitalId, date, status } = req.query;
    const query = {};
    
    if (doctorId) query.doctorId = doctorId;
    if (hospitalId) query.hospitalId = hospitalId;
    if (date) query.date = date;
    if (status) query.status = status;
    
    const slots = await Slot.find(query)
      .populate('doctorId', 'name')
      .populate('hospitalId', 'name')
      .sort({ date: 1, startTime: 1 });
    
    res.json(slots);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Khóa slot
router.patch('/:id/lock', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const slot = await Slot.findById(req.params.id);
    if (!slot) {
      return res.status(404).json({ message: 'Không tìm thấy slot' });
    }
    
    if (slot.status === 'booked') {
      return res.status(400).json({ message: 'Không thể khóa slot đã được đặt' });
    }
    
    slot.status = 'locked';
    await slot.save();
    res.json(slot);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Mở khóa slot
router.patch('/:id/unlock', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const slot = await Slot.findById(req.params.id);
    if (!slot) {
      return res.status(404).json({ message: 'Không tìm thấy slot' });
    }
    
    if (slot.status === 'booked') {
      return res.status(400).json({ message: 'Không thể mở khóa slot đã được đặt' });
    }
    
    slot.status = 'available';
    await slot.save();
    res.json(slot);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Xóa slot (chỉ slot available)
router.delete('/:id', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const slot = await Slot.findById(req.params.id);
    if (!slot) {
      return res.status(404).json({ message: 'Không tìm thấy slot' });
    }
    
    if (slot.status === 'booked') {
      return res.status(400).json({ message: 'Không thể xóa slot đã được đặt' });
    }
    
    await Slot.findByIdAndDelete(req.params.id);
    res.json({ message: 'Đã xóa slot thành công' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Lấy slot available để đặt lịch (public)
router.get('/available', async (req, res) => {
  try {
    const { doctorId, hospitalId, date, appointmentType } = req.query;
    const query = { status: 'available' };
    
    if (doctorId) query.doctorId = doctorId;
    if (hospitalId) query.hospitalId = hospitalId;
    if (date) query.date = date;
    if (appointmentType) query.appointmentType = appointmentType;
    
    const slots = await Slot.find(query)
      .populate('doctorId', 'name avatar specialty')
      .populate('hospitalId', 'name address')
      .sort({ date: 1, startTime: 1 });
    
    res.json(slots);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

