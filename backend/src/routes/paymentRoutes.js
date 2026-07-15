const express = require('express');
const router = express.Router();
const { createPayment, getPayments, confirmSaleFromQr } = require('../controllers/paymentController');
const { protect, authorize } = require('../middlewares/auth');

router.use(protect);

router.route('/')
  .post(authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER', 'EMPLOYEE', 'SELLER'), createPayment)
  .get(getPayments);

router.route('/confirm-from-qr')
  .post(confirmSaleFromQr);

module.exports = router;
