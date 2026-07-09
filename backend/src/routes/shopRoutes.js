const express = require('express');
const router = express.Router();
const { createShop, getShops, updateShop } = require('../controllers/shopController');
const { protect, authorize } = require('../middlewares/auth');

router.use(protect);

router.route('/')
  .post(authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER'), createShop)
  .get(getShops);

router.route('/:id')
  .put(authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER'), updateShop);

module.exports = router;
