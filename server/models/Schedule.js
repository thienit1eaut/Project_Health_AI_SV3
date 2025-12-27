
const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' }, // Nếu null = lịch chung
  dayOfWeek: { type: Number, required: true, min: 0, max: 6 }, // 0 = CN, 1 = T2, ..., 6 = T7
  startTime: { type: String, required: true }, // Format: "08:00"
  endTime: { type: String, required: true }, // Format: "12:00"
  appointmentType: { type: String, enum: ['offline', 'online', 'both'], default: 'both' },
  price: { type: Number }, // Giá khám tại cơ sở này
  isRecurring: { type: Boolean, default: true }, // Lịch lặp hàng tuần
  isActive: { type: Boolean, default: true },
  exceptions: [{ // Ngày nghỉ / ngày đặc biệt
    date: { type: String, required: true }, // Format: "YYYY-MM-DD"
    reason: { type: String }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Index để tránh trùng lịch
scheduleSchema.index({ doctorId: 1, hospitalId: 1, dayOfWeek: 1, startTime: 1, endTime: 1 }, { unique: true });

module.exports = mongoose.model('Schedule', scheduleSchema);

