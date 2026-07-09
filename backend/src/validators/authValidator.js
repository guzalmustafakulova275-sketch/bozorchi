const Joi = require('joi');

const registerSchema = Joi.object({
  phone: Joi.string().required(),
  password: Joi.string().min(6).required(),
  firstName: Joi.string().required(),
  lastName: Joi.string().optional(),
  roleName: Joi.string().valid('SUPER_ADMIN', 'ADMIN', 'SHOP_OWNER', 'EMPLOYEE', 'CUSTOMER', 'SUPPLIER').required()
});

const loginSchema = Joi.object({
  phone: Joi.string().required(),
  password: Joi.string().required()
});

module.exports = { registerSchema, loginSchema };
