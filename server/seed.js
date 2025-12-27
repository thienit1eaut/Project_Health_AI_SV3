
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

// Load env vars
dotenv.config();

// Dữ liệu Bác sĩ mẫu
const doctorsData = [
  {
    name: "PGS.TS.BS Nguyễn Văn An",
    specialty: "Tim mạch",
    hospital: "Bệnh viện Đại học Y Dược",
    experience: 20,
    rating: 4.9,
    reviewCount: 150,
    avatar: "https://picsum.photos/id/1005/200/200",
    price: 500000,
    introduction: "Chuyên gia đầu ngành về nội tim mạch và can thiệp mạch vành với hơn 20 năm kinh nghiệm.",
    services: ["Khám tim mạch tổng quát", "Siêu âm tim", "Tư vấn tăng huyết áp"],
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
    introduction: "Bác sĩ Bích chuyên điều trị mụn, nám và các bệnh lý da liễu thẩm mỹ.",
    services: ["Trị mụn", "Laser thẩm mỹ", "Tư vấn chăm sóc da"],
    isOnlineAvailable: true,
    location: "Quận 3, TP.HCM"
  },
  {
    name: "BS.CKII Lê Minh Tâm",
    specialty: "Nhi khoa",
    hospital: "Bệnh viện Nhi Đồng 1",
    experience: 15,
    rating: 4.8,
    reviewCount: 210,
    avatar: "https://picsum.photos/id/1025/200/200",
    price: 400000,
    introduction: "Bác sĩ Tâm rất mát tay và yêu trẻ, chuyên trị các bệnh hô hấp và tiêu hóa ở trẻ em.",
    services: ["Khám nhi tổng quát", "Tư vấn dinh dưỡng", "Tiêm chủng"],
    isOnlineAvailable: false,
    location: "Quận 10, TP.HCM"
  },
  {
    name: "TS.BS Phạm Quốc Hùng",
    specialty: "Cơ xương khớp",
    hospital: "Bệnh viện Chợ Rẫy",
    experience: 25,
    rating: 5.0,
    reviewCount: 300,
    avatar: "https://picsum.photos/id/1012/200/200",
    price: 600000,
    introduction: "Chuyên gia phẫu thuật chấn thương chỉnh hình và thay khớp.",
    services: ["Phẫu thuật khớp", "Vật lý trị liệu", "Khám xương khớp"],
    isOnlineAvailable: true,
    location: "Quận 5, TP.HCM"
  },
  {
    name: "BS.CKI Hoàng Mai Anh",
    specialty: "Sức khỏe tinh thần",
    hospital: "Phòng khám Tâm lý Mai Anh",
    experience: 8,
    rating: 4.6,
    reviewCount: 45,
    avatar: "https://picsum.photos/id/338/200/200",
    price: 800000,
    introduction: "Lắng nghe và chia sẻ, giúp bạn vượt qua những rào cản tâm lý.",
    services: ["Tham vấn tâm lý", "Trị liệu trầm cảm", "Tư vấn hôn nhân"],
    isOnlineAvailable: true,
    location: "Quận Bình Thạnh, TP.HCM"
  }
];

const seedDB = async () => {
  try {
    // Kết nối DB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mediconnect', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('🔌 Connected to MongoDB...');

    // Xóa dữ liệu cũ (Reset)
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Doctor.deleteMany({});
    await Appointment.deleteMany({});

    // Tạo Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('123456', salt);

    // Tạo Users
    console.log('👤 Seeding Users...');
    const users = [
      {
        name: 'Admin System',
        email: 'admin@mediconnect.vn',
        password: hashedPassword,
        phone: '0900000000',
        role: 'admin'
      },
      {
        name: 'Nguyễn Văn Test',
        email: 'user@mediconnect.vn',
        password: hashedPassword,
        phone: '0911111111',
        role: 'patient'
      }
    ];
    await User.insertMany(users);

    // Tạo Doctors
    console.log('👨‍⚕️ Seeding Doctors...');
    await Doctor.insertMany(doctorsData);

    console.log('✅ Data Imported Successfully!');
    process.exit();
  } catch (err) {
    console.error('❌ Error with data import:', err);
    process.exit(1);
  }
};

seedDB();
