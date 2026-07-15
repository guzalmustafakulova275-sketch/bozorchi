const express = require('express');
const router = express.Router();
const { createCustomer, getCustomers, getCustomerByPhone, updateCustomer, deleteCustomer } = require('../controllers/customerController');
const { protect, authorize } = require('../middlewares/auth');

router.use(protect);

router.route('/')
  .post(authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER', 'EMPLOYEE', 'SELLER'), createCustomer)
  .get(getCustomers);

router.get('/by-phone/:phone', getCustomerByPhone);

router.route('/:id')
  .put(authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER', 'EMPLOYEE', 'SELLER'), updateCustomer)
  .delete(authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER'), deleteCustomer);

module.exports = router;
