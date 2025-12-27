
const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  scheduleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Schedule' }, // Lịch tạo ra slot này
  date: { type: String, required: true }, // Format: "YYYY-MM-DD"
  startTime: { type: String, required: true }, // Format: "08:00"
  endTime: { type: String, required: true }, // Format: "08:30"
  duration: { type: Number, default: 30 }, // Thời lượng (phút)
  appointmentType: { type: String, enum: ['offline', 'online'], required: true },
  price: { type: Number },
  status: { 
    type: String, 
    enum: ['available', 'booked', 'locked', 'cancelled'], 
    default: 'available' 
  },
  appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' }, // Nếu đã đặt
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Index để tìm slot nhanh và tránh trùng
slotSchema.index({ doctorId: 1, hospitalId: 1, date: 1, startTime: 1, endTime: 1 });
slotSchema.index({ date: 1, status: 1 });
slotSchema.index({ appointmentId: 1 });

module.exports = mongoose.model('Slot', slotSchema);

