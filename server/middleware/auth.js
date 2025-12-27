
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Không tìm thấy token xác thực' });

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET || 'secretkey123');
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ message: 'Token không hợp lệ' });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Truy cập bị từ chối. Chỉ dành cho Admin.' });
  }
};

const isAdminOrNhanVien = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'nhanvien')) {
    next();
  } else {
    res.status(403).json({ message: 'Truy cập bị từ chối. Chỉ dành cho Admin hoặc Nhân viên.' });
  }
};

module.exports = { verifyToken, isAdmin, isAdminOrNhanVien };
