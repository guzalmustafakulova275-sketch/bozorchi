const prisma = require('../config/db');

exports.getCategories = async (req, res) => {
  try {
    const shopId = req.user.shopId;
    const categories = await prisma.category.findMany({
      where: { shopId },
      include: { _count: { select: { products: true } } }
    });
    res.json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Nom kiritilishi shart' });
    const category = await prisma.category.create({
      data: { name, shopId: req.user.shopId }
    });
    res.status(201).json({ success: true, data: category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Nom kiritilishi shart' });

    const cat = await prisma.category.findFirst({ where: { id: parseInt(id), shopId: req.user.shopId } });
    if (!cat) return res.status(404).json({ success: false, message: 'Kategoriya topilmadi' });

    const updated = await prisma.category.update({
      where: { id: parseInt(id) },
      data: { name }
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const cat = await prisma.category.findFirst({ where: { id: parseInt(id), shopId: req.user.shopId } });
    if (!cat) return res.status(404).json({ success: false, message: 'Kategoriya topilmadi' });

    await prisma.category.delete({ where: { id: parseInt(id) } });
    res.json({ success: true, message: "Kategoriya o'chirildi" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
