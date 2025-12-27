
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Logger Middleware: Giúp bạn nhìn thấy request nào đang bay vào server
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Connect DB
mongoose.connect(process.env.MONGODB_URI , {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/admin', require('./routes/admin'));

// New architecture routes
app.use('/api/hospital-specialties', require('./routes/hospitalSpecialties'));
app.use('/api/hospital-doctors', require('./routes/hospitalDoctors'));
app.use('/api/doctor-hospital-specialties', require('./routes/doctorHospitalSpecialties'));
app.use('/api/doctor-schedules', require('./routes/doctorSchedules'));
app.use('/api/appointment-slots', require('./routes/appointmentSlots'));

// Legacy routes (for backward compatibility)
app.use('/api/schedules', require('./routes/schedules'));
app.use('/api/slots', require('./routes/slots'));

app.get('/', (req, res) => {
  res.send('MediConnect API is running');
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
