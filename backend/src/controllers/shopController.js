const prisma = require('../config/db');
const { createShopSchema, updateShopSchema } = require('../validators/shopValidator');

// @desc    Create a shop
// @route   POST /api/v1/shops
// @access  Private
const createShop = async (req, res, next) => {
  try {
    const { error } = createShopSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });

    const shop = await prisma.shop.create({
      data: {
        ...req.body,
        ownerId: req.user.id
      }
    });

    // Update user to have this shopId
    await prisma.user.update({
      where: { id: req.user.id },
      data: { shopId: shop.id }
    });

    res.status(201).json({ success: true, data: shop });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all shops
// @route   GET /api/v1/shops
// @access  Private
const getShops = async (req, res, next) => {
  try {
    let query = {};
    if (['SHOP_OWNER', 'EMPLOYEE'].includes(req.user.role.name)) {
       query.id = req.user.shopId;
    }

    const shops = await prisma.shop.findMany({ where: query });
    res.json({ success: true, count: shops.length, data: shops });
  } catch (error) {
    next(error);
  }
};

// @desc    Update shop
// @route   PUT /api/v1/shops/:id
// @access  Private
const updateShop = async (req, res, next) => {
  try {
    const { error } = updateShopSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });

    const shopId = parseInt(req.params.id);
    let shop = await prisma.shop.findUnique({ where: { id: shopId } });

    if (!shop) {
      return res.status(404).json({ success: false, message: 'Shop not found' });
    }

    if (shop.ownerId !== req.user.id && req.user.role.name !== 'SUPER_ADMIN') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this shop' });
    }

    shop = await prisma.shop.update({
      where: { id: shopId },
      data: req.body
    });

    res.json({ success: true, data: shop });
  } catch (error) {
    next(error);
  }
};

module.exports = { createShop, getShops, updateShop };
