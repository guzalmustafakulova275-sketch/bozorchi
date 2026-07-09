const express = require('express');
const { createDebt, getDebts, payDebt } = require('../controllers/debtController');
const { protect, authorize } = require('../middlewares/auth');

const router = express.Router();

router.route('/')
  .get(protect, getDebts)
  .post(protect, authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER', 'EMPLOYEE', 'SELLER'), createDebt);

router.route('/:id/pay')
  .post(protect, authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER', 'EMPLOYEE', 'SELLER'), payDebt);

module.exports = router;
