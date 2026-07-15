const express = require('express');
const { getCategories, createCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');
const { protect, authorize } = require('../middlewares/auth');

const router = express.Router();

router.route('/')
  .get(protect, getCategories)
  .post(protect, authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER', 'EMPLOYEE', 'SELLER'), createCategory);

router.route('/:id')
  .put(protect, authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER'), updateCategory)
  .delete(protect, authorize('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER'), deleteCategory);

module.exports = router;
