const bcrypt = require('bcrypt');
const prisma = require('../config/db');

exports.getStaff = async (req, res) => {
  try {
    const employees = await prisma.employee.findMany({
      where: { shopId: req.user.shopId },
      include: {
        user: { include: { role: true } }
      }
    });
    res.json({ success: true, data: employees });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.addStaff = async (req, res) => {
  try {
    const { phone, password, firstName, lastName, salary, roleName } = req.body;
    
    const userExists = await prisma.user.findUnique({ where: { phone } });
    if (userExists) return res.status(400).json({ success: false, message: 'Bu raqam band' });

    const roleNameFinal = roleName || 'SELLER';
    let role = await prisma.role.findUnique({ where: { name: roleNameFinal } });
    if (!role) role = await prisma.role.create({ data: { name: roleNameFinal } });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        phone,
        password: hashedPassword,
        firstName,
        lastName,
        roleId: role.id,
        shopId: req.user.shopId
      }
    });

    const employee = await prisma.employee.create({
      data: {
        userId: user.id,
        shopId: req.user.shopId,
        salary: salary ? parseFloat(salary) : 0
      },
      include: { user: { include: { role: true } } }
    });

    res.status(201).json({ success: true, data: employee });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
