const Joi = require('joi');

const createDebtSchema = Joi.object({
  customerId: Joi.number().required(),
  amount: Joi.number().min(0).required(),
  dueDate: Joi.date().optional().allow(null)
});

const payDebtSchema = Joi.object({
  amount: Joi.number().min(0).required()
});

module.exports = { createDebtSchema, payDebtSchema };
