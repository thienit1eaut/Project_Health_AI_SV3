const router = require("express").Router();
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const User = require("../models/User");
const Hospital = require("../models/Hospital");
const Article = require("../models/Article");
const { verifyToken, isAdminOrNhanVien } = require("../middleware/auth");
const mongoose = require("mongoose");

// ========== THỐNG KÊ / BÁO CÁO ==========
router.get("/stats", verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - 7);

    const [
      totalAppointments,
      newPatients,
      totalDoctors,
      activeDoctors,
      monthlyRevenue,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      weeklyAppointments,
    ] = await Promise.all([
      Appointment.countDocuments(),
      User.countDocuments({
        role: "patient",
        createdAt: { $gte: startOfMonth },
      }),
      Doctor.countDocuments(),
      Doctor.countDocuments({ isOnlineAvailable: true }),
      Appointment.aggregate([
        {
          $match: {
            status: { $in: ["Đã xác nhận", "Đã khám"] },
            createdAt: { $gte: startOfMonth },
          },
        },
        {
          $lookup: {
            from: "doctors",
            localField: "doctorId",
            foreignField: "_id",
            as: "doctor",
          },
        },
        { $unwind: "$doctor" },
        { $group: { _id: null, total: { $sum: "$doctor.price" } } },
      ]),
      Appointment.countDocuments({ status: "Chờ xác nhận" }),
      Appointment.countDocuments({ status: "Đã xác nhận" }),
      Appointment.countDocuments({ status: "Đã khám" }),
      Appointment.countDocuments({ createdAt: { $gte: startOfWeek } }),
    ]);

    res.json({
      totalAppointments,
      newPatients,
      totalDoctors,
      activeDoctors,
      monthlyRevenue: monthlyRevenue[0]?.total || 0,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      weeklyAppointments,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ========== QUẢN LÝ BÁC SĨ ==========
// Lấy tất cả bác sĩ (Admin)
router.get("/doctors", verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const doctors = await Doctor.find().sort({ createdAt: -1 });
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Tạo bác sĩ mới
router.post("/doctors", verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const newDoctor = new Doctor(req.body);
    const savedDoctor = await newDoctor.save();
    res.status(201).json(savedDoctor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Cập nhật bác sĩ
router.put("/doctors/:id", verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    req.body.updatedAt = new Date();
    const updated = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!updated)
      return res.status(404).json({ message: "Không tìm thấy bác sĩ" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Quản lý chuyên khoa của bác sĩ
router.post(
  "/doctors/:id/specialties",
  verifyToken,
  isAdminOrNhanVien,
  async (req, res) => {
    try {
      const { specialty, description, services } = req.body;
      const doctor = await Doctor.findById(req.params.id);
      if (!doctor)
        return res.status(404).json({ message: "Không tìm thấy bác sĩ" });

      // Kiểm tra chuyên khoa đã tồn tại chưa
      const exists = doctor.specialties.find((s) => s.specialty === specialty);
      if (exists) {
        return res
          .status(400)
          .json({ message: "Chuyên khoa đã được gán cho bác sĩ này" });
      }

      doctor.specialties.push({
        specialty,
        description,
        services: services || [],
      });
      await doctor.save();
      res.json(doctor);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// Xóa chuyên khoa của bác sĩ
router.delete(
  "/doctors/:id/specialties/:specialty",
  verifyToken,
  isAdminOrNhanVien,
  async (req, res) => {
    try {
      const doctor = await Doctor.findById(req.params.id);
      if (!doctor)
        return res.status(404).json({ message: "Không tìm thấy bác sĩ" });

      doctor.specialties = doctor.specialties.filter(
        (s) => s.specialty !== req.params.specialty
      );
      await doctor.save();
      res.json(doctor);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// Xóa bác sĩ
router.delete(
  "/doctors/:id",
  verifyToken,
  isAdminOrNhanVien,
  async (req, res) => {
    try {
      const deleted = await Doctor.findByIdAndDelete(req.params.id);
      if (!deleted)
        return res.status(404).json({ message: "Không tìm thấy bác sĩ" });
      res.json({ message: "Đã xóa bác sĩ thành công" });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// ========== QUẢN LÝ CƠ SỞ Y TẾ ==========
// Lấy tất cả cơ sở y tế
router.get("/hospitals", verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    // const hospitals = await Hospital.find()
    //   .populate('doctors.doctorId', 'name specialty avatar')
    //   .sort({ createdAt: -1 });
    const hospitals = await Hospital.find().sort({ createdAt: -1 });
    res.json(hospitals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Tạo cơ sở y tế mới
router.post("/hospitals", verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const newHospital = new Hospital(req.body);
    const savedHospital = await newHospital.save();
    res.status(201).json(savedHospital);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Cập nhật cơ sở y tế
router.put(
  "/hospitals/:id",
  verifyToken,
  isAdminOrNhanVien,
  async (req, res) => {
    try {
      req.body.updatedAt = new Date();
      const updated = await Hospital.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
      ).populate("doctors.doctorId", "name specialty avatar");
      if (!updated)
        return res.status(404).json({ message: "Không tìm thấy cơ sở y tế" });
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// Thêm bác sĩ vào cơ sở y tế
router.post(
  "/hospitals/:id/doctors",
  verifyToken,
  isAdminOrNhanVien,
  async (req, res) => {
    try {
      const { doctorId, role, workingDays, workingHours, price } = req.body;
      const hospital = await Hospital.findById(req.params.id);
      if (!hospital)
        return res.status(404).json({ message: "Không tìm thấy cơ sở y tế" });

      // Kiểm tra bác sĩ đã tồn tại chưa
      const exists = hospital.doctors.find(
        (d) => d.doctorId.toString() === doctorId
      );
      if (exists) {
        return res
          .status(400)
          .json({ message: "Bác sĩ đã được liên kết với cơ sở này" });
      }

      hospital.doctors.push({
        doctorId,
        role,
        workingDays,
        workingHours,
        price,
      });
      await hospital.save();

      const updated = await Hospital.findById(req.params.id).populate(
        "doctors.doctorId",
        "name specialty avatar"
      );
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// Xóa bác sĩ khỏi cơ sở y tế
router.delete(
  "/hospitals/:id/doctors/:doctorId",
  verifyToken,
  isAdminOrNhanVien,
  async (req, res) => {
    try {
      const hospital = await Hospital.findById(req.params.id);
      if (!hospital)
        return res.status(404).json({ message: "Không tìm thấy cơ sở y tế" });

      hospital.doctors = hospital.doctors.filter(
        (d) => d.doctorId.toString() !== req.params.doctorId
      );
      await hospital.save();

      const updated = await Hospital.findById(req.params.id).populate(
        "doctors.doctorId",
        "name specialty avatar"
      );
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// Xóa cơ sở y tế
router.delete(
  "/hospitals/:id",
  verifyToken,
  isAdminOrNhanVien,
  async (req, res) => {
    try {
      const deleted = await Hospital.findByIdAndDelete(req.params.id);
      if (!deleted)
        return res.status(404).json({ message: "Không tìm thấy cơ sở y tế" });
      res.json({ message: "Đã xóa cơ sở y tế thành công" });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// ========== QUẢN LÝ LỊCH HẸN ==========
// Lấy tất cả lịch hẹn (đã có trong appointments.js nhưng thêm vào đây để quản lý tập trung)
router.get(
  "/appointments",
  verifyToken,
  isAdminOrNhanVien,
  async (req, res) => {
    try {
      const appointments = await Appointment.find()
        .populate("userId", "name email phone")
        .populate({
          path: "slotId",
          populate: {
            path: "scheduleId",
            populate: {
              path: "doctorHospitalSpecialtyId",
              populate: [
                { path: "doctorId", select: "name avatar title" },
                { path: "hospitalId", select: "name address" },
                { path: "specialtyId", select: "name" },
              ],
            },
          },
        })
        .sort({ createdAt: -1 });
      res.json(appointments);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// Cập nhật trạng thái lịch hẹn
router.patch(
  "/appointments/:id/status",
  verifyToken,
  isAdminOrNhanVien,
  async (req, res) => {
    try {
      const { status } = req.body;
      const validStatuses = [
        "Chờ xác nhận",
        "Đã xác nhận",
        "Đã khám",
        "Đã hủy",
        "Bị lỡ",
      ];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: "Trạng thái không hợp lệ" });
      }

      const updated = await Appointment.findByIdAndUpdate(
        req.params.id,
        { status, updatedAt: new Date() },
        { new: true }
      )
        .populate("userId", "name email")
        .populate({
          path: "slotId",
          populate: {
            path: "scheduleId",
            populate: {
              path: "doctorHospitalSpecialtyId",
              populate: [
                { path: "doctorId", select: "name" },
                { path: "hospitalId", select: "name" },
                { path: "specialtyId", select: "name" },
              ],
            },
          },
        });

      if (!updated)
        return res.status(404).json({ message: "Không tìm thấy lịch hẹn" });

      // Update slot status if appointment is cancelled
      if (status === "Đã hủy" && updated.slotId) {
        const AppointmentSlot = require("../models/AppointmentSlot");
        await AppointmentSlot.findByIdAndUpdate(updated.slotId._id, {
          status: "available",
          appointmentId: null,
        });
      }

      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// Đổi lịch hẹn
router.patch(
  "/appointments/:id/reschedule",
  verifyToken,
  isAdminOrNhanVien,
  async (req, res) => {
    try {
      const { slotId } = req.body;
      if (!slotId) {
        return res
          .status(400)
          .json({ message: "Vui lòng cung cấp slotId mới" });
      }

      // Validate new slot exists and is available
      const AppointmentSlot = require("../models/AppointmentSlot");
      const newSlot = await AppointmentSlot.findById(slotId);
      if (!newSlot) {
        return res.status(404).json({ message: "Slot không tồn tại" });
      }
      if (newSlot.status !== "available") {
        return res.status(400).json({ message: "Slot không khả dụng" });
      }

      // Get old appointment
      const appointment = await Appointment.findById(req.params.id);
      if (!appointment) {
        return res.status(404).json({ message: "Không tìm thấy lịch hẹn" });
      }

      // Free old slot
      if (appointment.slotId) {
        await AppointmentSlot.findByIdAndUpdate(appointment.slotId, {
          status: "available",
          appointmentId: null,
        });
      }

      // Book new slot
      await AppointmentSlot.findByIdAndUpdate(slotId, {
        status: "booked",
        appointmentId: req.params.id,
      });

      // Get slot details for date/time
      const slotDetails = await AppointmentSlot.findById(slotId).populate({
        path: "scheduleId",
        populate: {
          path: "doctorHospitalSpecialtyId",
          populate: [
            { path: "doctorId", select: "name" },
            { path: "hospitalId", select: "name" },
            { path: "specialtyId", select: "name" },
          ],
        },
      });

      // Update appointment
      const updated = await Appointment.findByIdAndUpdate(
        req.params.id,
        {
          slotId,
          date: slotDetails.date,
          time: slotDetails.startTime,
          status: "Chờ xác nhận",
          doctorName:
            slotDetails.scheduleId?.doctorHospitalSpecialtyId?.doctorId?.name ||
            appointment.doctorName,
          hospitalName:
            slotDetails.scheduleId?.doctorHospitalSpecialtyId?.hospitalId
              ?.name || appointment.hospitalName,
          specialtyName:
            slotDetails.scheduleId?.doctorHospitalSpecialtyId?.specialtyId
              ?.name || appointment.specialtyName,
          updatedAt: new Date(),
        },
        { new: true }
      )
        .populate("userId", "name email")
        .populate({
          path: "slotId",
          populate: {
            path: "scheduleId",
            populate: {
              path: "doctorHospitalSpecialtyId",
              populate: [
                { path: "doctorId", select: "name" },
                { path: "hospitalId", select: "name" },
                { path: "specialtyId", select: "name" },
              ],
            },
          },
        });

      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// ========== QUẢN LÝ NGƯỜI DÙNG ==========
// Lấy tất cả người dùng
router.get("/users", verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const { role } = req.query;
    const query = role ? { role } : {};
    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cập nhật người dùng
router.put("/users/:id", verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    // Không cho phép cập nhật password qua endpoint này
    delete req.body.password;
    const updated = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    }).select("-password");
    if (!updated)
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Xóa người dùng
router.delete(
  "/users/:id",
  verifyToken,
  isAdminOrNhanVien,
  async (req, res) => {
    try {
      const deleted = await User.findByIdAndDelete(req.params.id);
      if (!deleted)
        return res.status(404).json({ message: "Không tìm thấy người dùng" });
      res.json({ message: "Đã xóa người dùng thành công" });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// ========== QUẢN LÝ NỘI DUNG (BÀI VIẾT) ==========
// Lấy tất cả bài viết
router.get("/articles", verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const articles = await Article.find()
      .populate("authorId", "name")
      .sort({ createdAt: -1 });
    res.json(articles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Tạo bài viết mới
router.post("/articles", verifyToken, isAdminOrNhanVien, async (req, res) => {
  try {
    const newArticle = new Article({
      ...req.body,
      authorId: req.user._id,
    });
    if (req.body.published) {
      newArticle.publishedAt = new Date();
    }
    const savedArticle = await newArticle.save();
    res.status(201).json(savedArticle);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Cập nhật bài viết
router.put(
  "/articles/:id",
  verifyToken,
  isAdminOrNhanVien,
  async (req, res) => {
    try {
      req.body.updatedAt = new Date();
      if (req.body.published && !req.body.publishedAt) {
        req.body.publishedAt = new Date();
      }
      const updated = await Article.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
      });
      if (!updated)
        return res.status(404).json({ message: "Không tìm thấy bài viết" });
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// Xóa bài viết
router.delete(
  "/articles/:id",
  verifyToken,
  isAdminOrNhanVien,
  async (req, res) => {
    try {
      const deleted = await Article.findByIdAndDelete(req.params.id);
      if (!deleted)
        return res.status(404).json({ message: "Không tìm thấy bài viết" });
      res.json({ message: "Đã xóa bài viết thành công" });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

module.exports = router;
