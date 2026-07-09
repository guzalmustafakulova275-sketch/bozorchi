const prisma = require('../config/db');

exports.getBlacklist = async (req, res) => {
  try {
    const blacklist = await prisma.blacklist.findMany();
    res.json({ success: true, data: blacklist });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.addBlacklist = async (req, res) => {
  try {
    const { phone, reason } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'Telefon raqam kiritilishi shart' });

    const existing = await prisma.blacklist.findUnique({ where: { phone } });
    if (existing) return res.status(400).json({ success: false, message: 'Bu raqam allaqachon qora ro\'yxatda' });

    const item = await prisma.blacklist.create({
      data: { phone, reason }
    });
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
