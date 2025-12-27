
const router = require('express').Router();
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Lấy danh sách bác sĩ (Public)
router.get('/', async (req, res) => {
  try {
    const { q, spec } = req.query;
    let query = {};
    
    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { hospital: { $regex: q, $options: 'i' } }
      ];
    }
    if (spec) {
      query.specialty = spec;
    }

    const doctors = await Doctor.find(query);
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Lấy chi tiết bác sĩ (Public)
router.get('/:id', async (req, res) => {
  try {
    // Kiểm tra xem id có phải ObjectId hợp lệ không
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Không tìm thấy bác sĩ' });
    }
    
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Không tìm thấy bác sĩ' });
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Tạo bác sĩ mới (Admin)
router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const newDoctor = new Doctor(req.body);
    const savedDoctor = await newDoctor.save();
    res.status(201).json(savedDoctor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Seed data giả lập (Chạy 1 lần để có data)
router.post('/seed', async (req, res) => {
    try {
        const count = await Doctor.countDocuments();
        if(count > 0) return res.json({message: "Data already exists"});
        
        const mockDoctors = [
             {
                name: "PGS.TS.BS Nguyễn Văn An",
                specialty: "Tim mạch",
                hospital: "Bệnh viện Đại học Y Dược",
                experience: 20,
                rating: 4.9,
                reviewCount: 150,
                avatar: "https://picsum.photos/id/1005/200/200",
                price: 500000,
                introduction: "Chuyên gia đầu ngành về nội tim mạch.",
                services: ["Khám tim mạch tổng quát", "Siêu âm tim"],
                isOnlineAvailable: true,
                location: "Quận 5, TP.HCM"
            },
            {
                name: "ThS.BS Trần Thị Bích",
                specialty: "Da liễu",
                hospital: "Phòng khám Da liễu Sài Gòn",
                experience: 10,
                rating: 4.7,
                reviewCount: 89,
                avatar: "https://picsum.photos/id/342/200/200",
                price: 300000,
                introduction: "Bác sĩ Bích chuyên điều trị mụn, nám.",
                services: ["Trị mụn", "Laser thẩm mỹ"],
                isOnlineAvailable: true,
                location: "Quận 3, TP.HCM"
            }
        ];
        await Doctor.insertMany(mockDoctors);
        res.json({message: "Seeded successfully"});
    } catch(err) {
        res.status(500).json({message: err.message});
    }
});

module.exports = router;
