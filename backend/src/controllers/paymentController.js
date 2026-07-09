const prisma = require('../config/db');
const { createPaymentSchema } = require('../validators/paymentValidator');

const createPayment = async (req, res, next) => {
  try {
    const { error } = createPaymentSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });

    const shopId = req.user.shopId;
    if (!shopId) return res.status(400).json({ success: false, message: 'User does not belong to any shop' });

    const { customerId, amount, paymentType, transactions } = req.body;

    const result = await prisma.$transaction(async (prisma) => {
      const payment = await prisma.payment.create({
        data: {
          shopId,
          customerId: customerId || null,
          amount,
          paymentType,
          status: 'SUCCESS'
        }
      });

      for (const t of transactions) {
        await prisma.transaction.create({
          data: {
            shopId,
            productId: t.productId,
            paymentId: payment.id,
            quantity: t.quantity,
            price: t.price
          }
        });
      }

      return payment;
    });

    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const getPayments = async (req, res, next) => {
  try {
    const shopId = req.user.shopId;
    let query = {};
    if (shopId) query.shopId = shopId;

    const payments = await prisma.payment.findMany({
      where: query,
      include: { transactions: { include: { product: true } }, customer: true }
    });

    res.json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    next(error);
  }
};

module.exports = { createPayment, getPayments };
