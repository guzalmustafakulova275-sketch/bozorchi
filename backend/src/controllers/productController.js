const prisma = require('../config/db');
const { createProductSchema } = require('../validators/productValidator');
const path = require('path');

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
        await prisma.user.update({ where: { id: req.user.id }, data: { shopId: shop.id } });
      }
      shopId = shop.id;
    }

    const { stock, categoryId: rawCategoryId, ...productData } = req.body;

    let categoryId = rawCategoryId;
    if (!categoryId || categoryId === 1) {
      let defaultCat = await prisma.category.findFirst({ where: { shopId, name: 'Umumiy' } });
      if (!defaultCat) {
        defaultCat = await prisma.category.create({ data: { shopId, name: 'Umumiy' } });
      }
      categoryId = defaultCat.id;
    } else {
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

    // Handle uploaded image file
    if (req.file) {
      const imageUrl = `/uploads/${req.file.filename}`;
      await prisma.productImage.create({
        data: { url: imageUrl, productId: product.id }
      });
    }

    // Return product with images
    const fullProduct = await prisma.product.findUnique({
      where: { id: product.id },
      include: { images: true, category: true, inventory: true }
    });

    const result = {
      ...fullProduct,
      stock: fullProduct.inventory.reduce((sum, inv) => sum + inv.quantity, 0)
    };

    res.status(201).json({ success: true, data: result });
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
      include: { category: true, inventory: true, images: true }
    });

    const data = products.map(p => ({
      ...p,
      stock: p.inventory.reduce((sum, inv) => sum + inv.quantity, 0)
    }));

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const shopId = req.user.shopId;

    const product = await prisma.product.findFirst({ where: { id: parseInt(id), shopId } });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Mahsulot topilmadi' });
    }

    // Delete related records first
    await prisma.productImage.deleteMany({ where: { productId: parseInt(id) } });
    await prisma.inventory.deleteMany({ where: { productId: parseInt(id) } });
    await prisma.product.delete({ where: { id: parseInt(id) } });

    res.json({ success: true, message: "Mahsulot o'chirildi" });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const shopId = req.user.shopId;

    const product = await prisma.product.findFirst({ where: { id: parseInt(id), shopId } });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Mahsulot topilmadi' });
    }

    const { stock, ...updateData } = req.body;

    const updated = await prisma.product.update({
      where: { id: parseInt(id) },
      data: updateData
    });

    if (stock !== undefined) {
      const existingInv = await prisma.inventory.findFirst({ where: { productId: parseInt(id), shopId } });
      if (existingInv) {
        await prisma.inventory.update({ where: { id: existingInv.id }, data: { quantity: parseInt(stock) } });
      } else {
        await prisma.inventory.create({ data: { shopId, productId: parseInt(id), quantity: parseInt(stock) } });
      }
    }

    if (req.file) {
      const imageUrl = `/uploads/${req.file.filename}`;
      await prisma.productImage.create({ data: { url: imageUrl, productId: parseInt(id) } });
    }

    const fullProduct = await prisma.product.findUnique({
      where: { id: parseInt(id) },
      include: { images: true, category: true, inventory: true }
    });

    const result = {
      ...fullProduct,
      stock: fullProduct.inventory.reduce((sum, inv) => sum + inv.quantity, 0)
    };

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = { createProduct, getProducts, deleteProduct, updateProduct };
