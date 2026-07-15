const prisma = require('../config/db');
const { createCustomerSchema } = require('../validators/customerValidator');

const createCustomer = async (req, res, next) => {
  try {
    const { error } = createCustomerSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });

    let shopId = req.user.shopId;
    if (!shopId) {
      let shop = await prisma.shop.findFirst({ where: { ownerId: req.user.id } });
      if (!shop) {
        shop = await prisma.shop.create({ data: { name: `${req.user.firstName} do'koni`, ownerId: req.user.id } });
        await prisma.user.update({ where: { id: req.user.id }, data: { shopId: shop.id } });
      }
      shopId = shop.id;
    }

    const existingUser = await prisma.user.findUnique({ where: { phone: req.body.phone } });
    const customer = await prisma.customer.create({
      data: { ...req.body, shopId, userId: existingUser ? existingUser.id : null }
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

const getCustomerByPhone = async (req, res, next) => {
  try {
    const shopId = req.user.shopId;
    const phone = req.params.phone;
    const customer = await prisma.customer.findFirst({ where: { phone, shopId } });
    if (!customer) return res.status(404).json({ success: false, message: 'Mijoz topilmadi' });
    res.json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

const updateCustomer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const shopId = req.user.shopId;
    const customer = await prisma.customer.findFirst({ where: { id: parseInt(id), shopId } });
    if (!customer) return res.status(404).json({ success: false, message: 'Mijoz topilmadi' });

    const updated = await prisma.customer.update({
      where: { id: parseInt(id) },
      data: req.body
    });
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

const deleteCustomer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const shopId = req.user.shopId;
    const customer = await prisma.customer.findFirst({ where: { id: parseInt(id), shopId } });
    if (!customer) return res.status(404).json({ success: false, message: 'Mijoz topilmadi' });

    await prisma.customer.delete({ where: { id: parseInt(id) } });
    res.json({ success: true, message: "Mijoz o'chirildi" });
  } catch (error) {
    next(error);
  }
};

module.exports = { createCustomer, getCustomers, getCustomerByPhone, updateCustomer, deleteCustomer };
