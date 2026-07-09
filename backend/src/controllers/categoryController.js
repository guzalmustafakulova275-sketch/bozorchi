const prisma = require('../config/db');

exports.getCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { shopId: req.user.shopId }
    });
    res.json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Name is required' });

    const category = await prisma.category.create({
      data: { name, shopId: req.user.shopId }
    });
    res.status(201).json({ success: true, data: category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
