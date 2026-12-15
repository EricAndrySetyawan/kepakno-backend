// Controllers index for easy imports
const AuthController = require('./authController');
const UserController = require('./userController');
const AdminUserController = require('./adminUserController');
const PaketController = require('./paketMenuKategoriController').PaketController;
const MenuController = require('./paketMenuKategoriController').MenuController;
const KategoriController = require('./paketMenuKategoriController').KategoriController;
const LanggananController = require('./langgananController');
const PesananController = require('./pesananController');
const PembayaranController = require('./pembayaranController');

module.exports = {
  AuthController,
  UserController,
  AdminUserController,
  PaketController,
  MenuController,
  KategoriController,
  LanggananController,
  PesananController,
  PembayaranController,
};
