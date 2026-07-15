const prisma = require('../config/db');
const { createDebtSchema, payDebtSchema } = require('../validators/debtValidator');

const createDebt = async (req, res, next) => {
  try {
    const { error } = createDebtSchema.validate(req.body);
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

    const customer = await prisma.customer.findUnique({ where: { id: req.body.customerId } });
    if (!customer || customer.shopId !== shopId) {
      return res.status(404).json({ success: false, message: 'Customer not found in this shop' });
    }

    const debt = await prisma.debt.create({ data: { ...req.body, shopId } });
    res.status(201).json({ success: true, data: debt });
  } catch (error) {
    next(error);
  }
};

const getDebts = async (req, res, next) => {
  try {
    const shopId = req.user.shopId;
    let query = { shopId };

    if (req.query.status) query.status = req.query.status;

    const debts = await prisma.debt.findMany({
      where: query,
      include: { customer: true, payments: true }
    });

    res.json({ success: true, count: debts.length, data: debts });
  } catch (error) {
    next(error);
  }
};

const payDebt = async (req, res, next) => {
  try {
    const { error } = payDebtSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });

    const debtId = parseInt(req.params.id);
    const amountToPay = parseFloat(req.body.amount);
    
    let debt = await prisma.debt.findUnique({
      where: { id: debtId },
      include: { payments: true }
    });

    if (!debt || debt.shopId !== req.user.shopId) {
      return res.status(404).json({ success: false, message: 'Debt not found' });
    }

    const totalPaid = debt.payments.reduce((acc, pay) => acc + parseFloat(pay.amount), 0);
    const remaining = parseFloat(debt.amount) - totalPaid;

    if (amountToPay > remaining) {
      return res.status(400).json({ success: false, message: `Cannot pay more than remaining debt amount: ${remaining}` });
    }

    const debtPayment = await prisma.debtPayment.create({
      data: {
        debtId,
        amount: amountToPay
      }
    });

    const newTotalPaid = totalPaid + amountToPay;
    const status = newTotalPaid >= parseFloat(debt.amount) ? 'PAID' : 'PARTIAL';

    debt = await prisma.debt.update({
      where: { id: debtId },
      data: { status }
    });

    res.json({ success: true, data: { debt, payment: debtPayment } });
  } catch (error) {
    next(error);
  }
};

const confirmDebtFromQr = async (req, res, next) => {
  try {
    const { shopId, customerId, amount, dueDate } = req.body;
    
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Mijoz topilmadi' });
    }
    
    if (customer.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Siz bu qarzni tasdiqlay olmaysiz' });
    }

    if (customer.shopId !== shopId) {
      return res.status(400).json({ success: false, message: 'Do\'kon mos kelmadi' });
    }

    const debt = await prisma.debt.create({
      data: {
        shopId,
        customerId,
        amount: parseFloat(amount),
        dueDate: dueDate ? new Date(dueDate) : undefined
      }
    });

    res.status(201).json({ success: true, data: debt });
  } catch (error) {
    next(error);
  }
};

module.exports = { createDebt, getDebts, payDebt, confirmDebtFromQr };
