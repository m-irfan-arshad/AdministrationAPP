const Joi = require('joi');
const { objectId, string } = require('./custom.validation');

const createTenant = {
  body: Joi.object().keys({
    name: Joi.string().required().min(3).max(150).custom(string),
    tenantKey: Joi.string().required().min(3).max(100).custom(string),
    isActive: Joi.boolean().required(),
  }),
};

const getTenants = {
  query: Joi.object().keys({
    name: Joi.string(),
    isActive: Joi.boolean(),
    search: Joi.string(),
    sortBy: Joi.string().valid('name', 'tenantKey', 'isActive'),
    sortOrder: Joi.string().valid('asc', 'desc'),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getTenant = {
  params: Joi.object().keys({
    tenantId: Joi.string().custom(objectId),
  }),
};

const updateTenant = {
  params: Joi.object().keys({
    tenantId: Joi.required().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      name: Joi.string().min(3).max(150).custom(string),
      tenantKey: Joi.string().min(3).max(100).custom(string),
      isActive: Joi.boolean(),
    })
    .min(1),
};

const deleteTenant = {
  params: Joi.object().keys({
    tenantId: Joi.string().custom(objectId),
  }),
};

module.exports = {
  createTenant,
  getTenants,
  getTenant,
  updateTenant,
  deleteTenant,
};
