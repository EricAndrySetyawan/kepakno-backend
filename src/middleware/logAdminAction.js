const db = require('../config/db');

const logAdminAction = async (req, res, next) => {
  // Override res.json untuk capture response
  const originalJson = res.json.bind(res);

  res.json = function (data) {
    // Hanya catat jika response sukses dan user adalah admin
    if (
      res.statusCode < 400 &&
      req.user &&
      req.user.role === 'admin' &&
      (req.method === 'POST' || req.method === 'PUT' || req.method === 'DELETE' || req.method === 'PATCH')
    ) {
      recordAdminLog(req, data).catch((err) => {
        console.error('Error logging admin action:', err);
      });
    }

    return originalJson(data);
  };

  next();
};

const recordAdminLog = async (req, data) => {
  try {
    const { user } = req;
    const aktivitas = `${req.method} ${req.originalUrl}`;

    const sql = `
      INSERT INTO admin_logs (admin_id, aktivitas)
      VALUES (?, ?)
    `;

    await db.query(sql, [user.user_id, aktivitas]);
  } catch (error) {
    console.error('Failed to record admin log:', error);
  }
};

module.exports = logAdminAction;
