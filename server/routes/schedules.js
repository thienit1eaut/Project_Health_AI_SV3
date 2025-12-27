
const router = require('express').Router();
const Schedule = require('../models/Schedule');
const Slot = require('../models/Slot');
const { verifyToken, isAdminOrNhanVien } = require('../middleware/auth');

// Lấy lịch làm việc của bác sĩ
router.get('/doctor/:doctorId', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const { hospitalId } = req.query;
    const query = { doctorId: req.params.doctorId };
    if (hospitalId) query.hospitalId = hospitalId;
    
    const schedules = await Schedule.find(query).populate('hospitalId', 'name');
    res.json(schedules);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Tạo lịch làm việc
router.post('/', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const { doctorId, hospitalId, dayOfWeek, startTime, endTime, appointmentType, price } = req.body;
    
    // Kiểm tra trùng lịch
    const existing = await Schedule.findOne({
      doctorId,
      hospitalId: hospitalId || null,
      dayOfWeek,
      startTime,
      endTime
    });
    
    if (existing) {
      return res.status(400).json({ message: 'Lịch làm việc đã tồn tại hoặc bị trùng' });
    }
    
    // Kiểm tra thời gian hợp lệ
    if (startTime >= endTime) {
      return res.status(400).json({ message: 'Giờ kết thúc phải sau giờ bắt đầu' });
    }
    
    const schedule = new Schedule({
      doctorId,
      hospitalId: hospitalId || null,
      dayOfWeek,
      startTime,
      endTime,
      appointmentType,
      price
    });
    
    const saved = await schedule.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Cập nhật lịch làm việc
router.put('/:id', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    // Kiểm tra xem lịch đã có slot đã đặt chưa
    const schedule = await Schedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ message: 'Không tìm thấy lịch làm việc' });
    }
    
    const hasBookedSlots = await Slot.exists({ 
      scheduleId: schedule._id, 
      status: 'booked' 
    });
    
    if (hasBookedSlots) {
      return res.status(400).json({ 
        message: 'Không thể sửa lịch đã có slot đã đặt. Vui lòng khóa lịch thay vì sửa.' 
      });
    }
    
    req.body.updatedAt = new Date();
    const updated = await Schedule.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Xóa lịch làm việc
router.delete('/:id', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const schedule = await Schedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ message: 'Không tìm thấy lịch làm việc' });
    }
    
    // Kiểm tra slot đã đặt
    const hasBookedSlots = await Slot.exists({ 
      scheduleId: schedule._id, 
      status: 'booked' 
    });
    
    if (hasBookedSlots) {
      return res.status(400).json({ 
        message: 'Không thể xóa lịch đã có slot đã đặt' 
      });
    }
    
    // Xóa các slot available liên quan
    await Slot.deleteMany({ scheduleId: schedule._id, status: 'available' });
    
    await Schedule.findByIdAndDelete(req.params.id);
    res.json({ message: 'Đã xóa lịch làm việc thành công' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Thêm ngày nghỉ / exception
router.post('/:id/exceptions', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const { date, reason } = req.body;
    const schedule = await Schedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ message: 'Không tìm thấy lịch làm việc' });
    }
    
    schedule.exceptions.push({ date, reason });
    await schedule.save();
    res.json(schedule);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Tạo slot từ lịch làm việc
router.post('/:id/generate-slots', verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const { startDate, endDate, duration = 30 } = req.body;
    const schedule = await Schedule.findById(req.params.id).populate('doctorId');
    
    if (!schedule) {
      return res.status(404).json({ message: 'Không tìm thấy lịch làm việc' });
    }
    
    const slots = [];
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dayOfWeek = d.getDay();
      
      // Kiểm tra ngày có trong lịch làm việc không
      if (dayOfWeek !== schedule.dayOfWeek) continue;
      
      // Kiểm tra ngày có trong exceptions không
      const dateStr = d.toISOString().split('T')[0];
      const isException = schedule.exceptions.some(ex => ex.date === dateStr);
      if (isException) continue;
      
      // Tạo slot theo duration
      const [startHour, startMin] = schedule.startTime.split(':').map(Number);
      const [endHour, endMin] = schedule.endTime.split(':').map(Number);
      
      let currentTime = new Date(d);
      currentTime.setHours(startHour, startMin, 0, 0);
      
      const endTime = new Date(d);
      endTime.setHours(endHour, endMin, 0, 0);
      
      while (currentTime < endTime) {
        const slotStart = currentTime.toTimeString().slice(0, 5);
        const slotEnd = new Date(currentTime.getTime() + duration * 60000).toTimeString().slice(0, 5);
        
        // Kiểm tra slot không vượt quá endTime
        if (new Date(currentTime.getTime() + duration * 60000) > endTime) break;
        
        // Kiểm tra slot chưa tồn tại
        const existing = await Slot.findOne({
          doctorId: schedule.doctorId,
          hospitalId: schedule.hospitalId,
          date: dateStr,
          startTime: slotStart,
          endTime: slotEnd
        });
        
        if (!existing) {
          slots.push({
            doctorId: schedule.doctorId,
            hospitalId: schedule.hospitalId,
            scheduleId: schedule._id,
            date: dateStr,
            startTime: slotStart,
            endTime: slotEnd,
            duration,
            appointmentType: schedule.appointmentType === 'both' ? 'offline' : schedule.appointmentType,
            price: schedule.price,
            status: 'available'
          });
        }
        
        currentTime = new Date(currentTime.getTime() + duration * 60000);
      }
    }
    
    if (slots.length > 0) {
      await Slot.insertMany(slots);
    }
    
    res.json({ message: `Đã tạo ${slots.length} slot`, slots });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;

