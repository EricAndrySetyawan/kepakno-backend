const adminMiddleware = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User tidak ditemukan dalam request',
      });
    }

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak. Hanya admin yang dapat mengakses endpoint ini',
      });
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error pada middleware admin',
    });
  }
};

module.exports = adminMiddleware;
