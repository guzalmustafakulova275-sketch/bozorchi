const express = require('express');
const router = express.Router();
const { createCustomer, getCustomers } = require('../controllers/customerController');
const { protect, authorize } = require('../middlewares/auth');

router.use(protect);

router.route('/')
  .post(authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER', 'EMPLOYEE', 'SELLER'), createCustomer)
  .get(getCustomers);

module.exports = router;
