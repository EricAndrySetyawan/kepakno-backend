const moment = require('moment-timezone');
const db = require('../config/db');

// Get current date/time
const getCurrentDateTime = () => {
  return moment.tz(process.env.TIMEZONE || 'Asia/Jakarta').format('YYYY-MM-DD HH:mm:ss');
};

// Get current date
const getCurrentDate = () => {
  return moment.tz(process.env.TIMEZONE || 'Asia/Jakarta').format('YYYY-MM-DD');
};

// Format date to ISO
const formatDateToISO = (date) => {
  return moment(date).tz(process.env.TIMEZONE || 'Asia/Jakarta').format('YYYY-MM-DD');
};

// Add days to date
const addDaysToDate = (date, days) => {
  return moment(date)
    .tz(process.env.TIMEZONE || 'Asia/Jakarta')
    .add(days, 'days')
    .format('YYYY-MM-DD');
};

// Log security event
const logSecurityEvent = async (userId, aktivitas, ipAddress, deviceInfo, status = 'sukses') => {
  try {
    const sql = `
      INSERT INTO security_logs (user_id, aktivitas, ip_address, device_info, status)
      VALUES (?, ?, ?, ?, ?)
    `;

    await db.query(sql, [userId || null, aktivitas, ipAddress, deviceInfo, status]);
  } catch (error) {
    console.error('Error logging security event:', error);
  }
};

// Get user IP from request
const getUserIp = (req) => {
  return (
    req.headers['x-forwarded-for']?.split(',')[0].trim() ||
    req.headers['x-real-ip'] ||
    req.connection.remoteAddress ||
    req.ip ||
    'unknown'
  );
};

// Get device info from user agent
const getDeviceInfo = (req) => {
  return req.get('user-agent') || 'unknown';
};

module.exports = {
  getCurrentDateTime,
  getCurrentDate,
  formatDateToISO,
  addDaysToDate,
  logSecurityEvent,
  getUserIp,
  getDeviceInfo,
};
