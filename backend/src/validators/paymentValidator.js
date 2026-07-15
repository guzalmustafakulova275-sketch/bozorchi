const Joi = require('joi');

const createPaymentSchema = Joi.object({
  customerId: Joi.number().optional().allow(null),
  amount: Joi.number().min(0).required(),
  paymentType: Joi.string().valid('CASH', 'CARD', 'TRANSFER').required(),
  transactions: Joi.array().items(
    Joi.object({
      productId: Joi.number().required(),
      quantity: Joi.number().min(1).required(),
      price: Joi.number().min(0).required()
    })
  ).optional().default([])
});

module.exports = { createPaymentSchema };
