import { Doctor, Article, AppointmentStatus, AppointmentType, Appointment } from './types';

export const SPECIALTIES = [
  "Tim mạch", "Da liễu", "Nhi khoa", "Thần kinh", "Tiêu hóa", 
  "Cơ xương khớp", "Sản phụ khoa", "Tai mũi họng", "Mắt", "Nha khoa"
];

export const MOCK_DOCTORS: Doctor[] = [
  {
    id: "dr-1",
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
    id: "dr-2",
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
    id: "dr-3",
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
    id: "dr-4",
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
    id: "dr-5",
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

export const MOCK_ARTICLES: Article[] = [
  {
    id: "art-1",
    title: "5 Dấu hiệu sớm của bệnh tim mạch bạn không nên bỏ qua",
    summary: "Nhận biết sớm các triệu chứng như đau ngực, khó thở có thể cứu mạng bạn.",
    image: "https://picsum.photos/id/1062/400/250",
    category: "Tim mạch",
    author: "Dr. Nguyen Van An",
    date: "10/05/2024"
  },
  {
    id: "art-2",
    title: "Chế độ dinh dưỡng cho trẻ biếng ăn",
    summary: "Các phương pháp khoa học giúp trẻ ăn ngon miệng hơn mà không cần ép buộc.",
    image: "https://picsum.photos/id/1080/400/250",
    category: "Nhi khoa",
    author: "Dr. Le Minh Tam",
    date: "12/05/2024"
  },
  {
    id: "art-3",
    title: "Làm việc từ xa: Bảo vệ cột sống như thế nào?",
    summary: "Ngồi đúng tư thế và các bài tập giãn cơ đơn giản tại nhà.",
    image: "https://picsum.photos/id/1059/400/250",
    category: "Sống khỏe",
    author: "Ban biên tập",
    date: "15/05/2024"
  }
];

export const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: "apt-1",
    doctorId: "dr-1",
    doctorName: "PGS.TS.BS Nguyễn Văn An",
    patientName: "Nguyễn Văn Bệnh Nhân",
    date: "2024-05-20",
    time: "09:00",
    type: AppointmentType.OFFLINE,
    status: AppointmentStatus.CONFIRMED,
    reason: "Đau ngực trái lan xuống tay"
  },
  {
    id: "apt-2",
    doctorId: "dr-2",
    doctorName: "ThS.BS Trần Thị Bích",
    patientName: "Nguyễn Văn Bệnh Nhân",
    date: "2024-05-22",
    time: "14:30",
    type: AppointmentType.ONLINE,
    status: AppointmentStatus.PENDING,
    reason: "Tư vấn da mụn"
  }
];