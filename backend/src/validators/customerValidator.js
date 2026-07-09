const Joi = require('joi');

const createCustomerSchema = Joi.object({
  firstName: Joi.string().required(),
  lastName: Joi.string().optional().allow(null, ''),
  phone: Joi.string().required()
});

module.exports = { createCustomerSchema };
