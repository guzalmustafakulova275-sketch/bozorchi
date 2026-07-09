const Joi = require('joi');

const createShopSchema = Joi.object({
  name: Joi.string().required(),
  address: Joi.string().optional().allow('', null),
  phone: Joi.string().optional().allow('', null)
});

const updateShopSchema = Joi.object({
  name: Joi.string().optional(),
  address: Joi.string().optional().allow('', null),
  phone: Joi.string().optional().allow('', null),
  isActive: Joi.boolean().optional()
});

module.exports = { createShopSchema, updateShopSchema };
