const express = require('express');
const router = express.Router();
const { createPayment, getPayments } = require('../controllers/paymentController');
const { protect, authorize } = require('../middlewares/auth');

router.use(protect);

router.route('/')
  .post(authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER', 'EMPLOYEE'), createPayment)
  .get(getPayments);

module.exports = router;
