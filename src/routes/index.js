// Routes index for easy mounting in app.js
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const adminUserRoutes = require('./adminUserRoutes');
const paketRoutes = require('./paketRoutes');
const menuRoutes = require('./menuRoutes');
const kategoriRoutes = require('./kategoriRoutes');
const langgananRoutes = require('./langgananRoutes');
const pesananRoutes = require('./pesananRoutes');
const pembayaranRoutes = require('./pembayaranRoutes');

module.exports = {
  authRoutes,
  userRoutes,
  adminUserRoutes,
  paketRoutes,
  menuRoutes,
  kategoriRoutes,
  langgananRoutes,
  pesananRoutes,
  pembayaranRoutes,
};
