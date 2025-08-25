const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createTenant = {
  body: Joi.object().keys({
    name: Joi.string().required(),
    tenantKey: Joi.string().required(),
    active: Joi.boolean().required(),
    status: Joi.string().required(),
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
  }),
};

const updateTenant = {
  params: Joi.object().keys({
    tenantId: Joi.required().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      name: Joi.string(),
      tenantKey: Joi.string(),
      active: Joi.boolean(),
      status: Joi.string(),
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
