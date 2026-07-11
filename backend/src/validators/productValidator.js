const Joi = require('joi');

const createProductSchema = Joi.object({
  name: Joi.string().required(),
  barcode: Joi.string().optional().allow(null, ''),
  description: Joi.string().optional().allow(null, ''),
  price: Joi.number().required(),
  costPrice: Joi.number().optional().allow(null),
  categoryId: Joi.number().optional().allow(null),
  stock: Joi.number().optional().allow(null)
});

module.exports = { createProductSchema };
