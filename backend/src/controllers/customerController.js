const prisma = require('../config/db');
const { createCustomerSchema } = require('../validators/customerValidator');

const createCustomer = async (req, res, next) => {
  try {
    const { error } = createCustomerSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });

    const shopId = req.user.shopId;
    if (!shopId) return res.status(400).json({ success: false, message: 'User does not belong to any shop' });

    const existingUser = await prisma.user.findUnique({ where: { phone: req.body.phone } });

    const customer = await prisma.customer.create({
      data: {
        ...req.body,
        shopId,
        userId: existingUser ? existingUser.id : null
      }
    });

    res.status(201).json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

const getCustomers = async (req, res, next) => {
  try {
    const shopId = req.user.shopId;
    let query = {};
    if (shopId) query.shopId = shopId;

    const customers = await prisma.customer.findMany({ where: query });
    res.json({ success: true, count: customers.length, data: customers });
  } catch (error) {
    next(error);
  }
};

module.exports = { createCustomer, getCustomers };
