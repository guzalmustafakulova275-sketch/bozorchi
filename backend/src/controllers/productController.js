const prisma = require('../config/db');
const { createProductSchema } = require('../validators/productValidator');

const createProduct = async (req, res, next) => {
  try {
    const { error } = createProductSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });

    const shopId = req.user.shopId;
    if (!shopId) return res.status(400).json({ success: false, message: 'User does not belong to any shop' });

    const { stock, ...productData } = req.body;

    const product = await prisma.product.create({
      data: {
        ...productData,
        shopId
      }
    });

    if (stock !== undefined && stock !== null) {
      await prisma.inventory.create({
        data: {
          shopId,
          productId: product.id,
          quantity: parseInt(stock)
        }
      });
    }

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

const getProducts = async (req, res, next) => {
  try {
    const shopId = req.user.shopId;
    let query = {};
    if (shopId) {
      query.shopId = shopId;
    }

    const products = await prisma.product.findMany({
      where: query,
      include: { category: true }
    });

    res.json({ success: true, count: products.length, data: products });
  } catch (error) {
    next(error);
  }
};

module.exports = { createProduct, getProducts };
