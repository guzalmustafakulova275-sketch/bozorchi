const prisma = require('../config/db');
const { createProductSchema } = require('../validators/productValidator');

const createProduct = async (req, res, next) => {
  try {
    const { error } = createProductSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });

    // Resolve shopId — try from user directly, then find/create by ownerId
    let shopId = req.user.shopId;
    if (!shopId) {
      let shop = await prisma.shop.findFirst({ where: { ownerId: req.user.id } });
      if (!shop) {
        shop = await prisma.shop.create({
          data: { name: `${req.user.firstName} do'koni`, ownerId: req.user.id }
        });
        // Save shopId back to the user for future requests
        await prisma.user.update({ where: { id: req.user.id }, data: { shopId: shop.id } });
      }
      shopId = shop.id;
    }

    const { stock, categoryId: rawCategoryId, ...productData } = req.body;

    let categoryId = rawCategoryId;
    // If no categoryId or it's the old hardcoded placeholder "1", use/create default
    if (!categoryId || categoryId === 1) {
      let defaultCat = await prisma.category.findFirst({ where: { shopId, name: 'Umumiy' } });
      if (!defaultCat) {
        defaultCat = await prisma.category.create({ data: { shopId, name: 'Umumiy' } });
      }
      categoryId = defaultCat.id;
    } else {
      // Verify this category actually belongs to this shop
      const cat = await prisma.category.findFirst({ where: { id: categoryId, shopId } });
      if (!cat) {
        let defaultCat = await prisma.category.findFirst({ where: { shopId, name: 'Umumiy' } });
        if (!defaultCat) {
          defaultCat = await prisma.category.create({ data: { shopId, name: 'Umumiy' } });
        }
        categoryId = defaultCat.id;
      }
    }

    const product = await prisma.product.create({
      data: { ...productData, categoryId, shopId }
    });

    if (stock !== undefined && stock !== null) {
      await prisma.inventory.create({
        data: { shopId, productId: product.id, quantity: parseInt(stock) }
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
