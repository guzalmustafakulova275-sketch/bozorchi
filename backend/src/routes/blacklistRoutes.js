const express = require('express');
const { getBlacklist, addBlacklist } = require('../controllers/blacklistController');
const { protect, authorize } = require('../middlewares/auth');

const router = express.Router();

router.route('/')
  .get(protect, getBlacklist)
  .post(protect, authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER'), addBlacklist);

module.exports = router;
