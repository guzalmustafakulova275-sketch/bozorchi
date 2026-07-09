const express = require('express');
const { getStaff, addStaff } = require('../controllers/staffController');
const { protect, authorize } = require('../middlewares/auth');

const router = express.Router();

router.route('/')
  .get(protect, getStaff)
  .post(protect, authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER'), addStaff);

module.exports = router;
