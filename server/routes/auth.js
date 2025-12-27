const router = require("express").Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Đăng ký
router.post("/register", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    // Check email exist
    const emailExist = await User.findOne({ email });
    if (emailExist)
      return res.status(400).json({ message: "Email đã tồn tại" });

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      name,
      email,
      phone,
      password: hashedPassword,
      role: "patient", // Mặc định là patient
    });

    await user.save();
    res.status(201).json({ message: "Đăng ký thành công" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Đăng nhập
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check user
    const user = await User.findOne({ email });
    if (!user)
      return res
        .status(400)
        .json({ message: "Email hoặc mật khẩu không đúng" });

    // Check password
    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass)
      return res
        .status(400)
        .json({ message: "Email hoặc mật khẩu không đúng" });

    // Create token
    const token = jwt.sign(
      { _id: user._id, role: user.role, name: user.name },
      process.env.JWT_SECRET || "secretkey123",
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Seed Admin & User (Chạy 1 lần để tạo tài khoản test)
router.post("/seed", async (req, res) => {
  try {
    // 1. Tạo Admin
    const adminEmail = "admin@mediconnect.vn";
    const adminExist = await User.findOne({ email: adminEmail });

    if (!adminExist) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash("123456", salt);

      const admin = new User({
        name: "Admin System",
        email: adminEmail,
        password: hashedPassword,
        phone: "0900000000",
        role: "admin",
      });
      await admin.save();
    }

    // 2. Tạo User thường
    const userEmail = "user@mediconnect.vn";
    const userExist = await User.findOne({ email: userEmail });

    if (!userExist) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash("123456", salt);

      const user = new User({
        name: "Nguyễn Văn Test",
        email: userEmail,
        password: hashedPassword,
        phone: "0911111111",
        role: "patient",
      });
      await user.save();
    }

    res.json({ message: "Đã tạo tài khoản mẫu thành công (Admin & User)" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
