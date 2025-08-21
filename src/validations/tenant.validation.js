const Joi = require('joi');
const { password, objectId } = require('./custom.validation');

const createTenant = {
  body: Joi.object().keys({
    tenantUUID: Joi.string().uuid(),
    name: Joi.string().required(),
    tenantKey: Joi.string().required(),
    active: Joi.boolean().required(),
    status: Joi.string().required(),
    updateByUserId: Joi.string().custom(objectId).required(),
  }),
};

const getTenants = {
  query: Joi.object().keys({
    name: Joi.string(),
    active: Joi.boolean(),
    status: Joi.string(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getTenant = {
  params: Joi.object().keys({
    tenantId: Joi.string().custom(objectId),
    tenantUUID: Joi.string().uuid(),
  }),
};

const updateTenant = {
  params: Joi.object().keys({
    tenantId: Joi.required().custom(objectId),
    tenantUUID: Joi.string().uuid(),
  }),
  body: Joi.object()
    .keys({
      email: Joi.string().email(),
      password: Joi.string().custom(password),
      name: Joi.string(),
    })
    .min(1),
};

const deleteTenant = {
  params: Joi.object().keys({
    tenantId: Joi.string().custom(objectId),
    tenantUUID: Joi.string().uuid(),
  }),
};

module.exports = {
  createTenant,
  getTenants,
  getTenant,
  updateTenant,
  deleteTenant,
};
