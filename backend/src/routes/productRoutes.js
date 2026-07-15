const express = require('express');
const router = express.Router();
const { createProduct, getProducts, deleteProduct, updateProduct } = require('../controllers/productController');
const { protect, authorize } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.use(protect);

router.route('/')
  .post(authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER', 'EMPLOYEE', 'SELLER'), upload.single('image'), createProduct)
  .get(getProducts);

router.route('/:id')
  .put(authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER', 'EMPLOYEE', 'SELLER'), upload.single('image'), updateProduct)
  .delete(authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER'), deleteProduct);

module.exports = router;
