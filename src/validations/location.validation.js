const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createLocation = {
  body: Joi.object().keys({
    name: Joi.string().required(),
    locationType: Joi.string().required(),
    address: Joi.string().required(),
    zipCode: Joi.string().required(),
    state: Joi.string().required(),
    isActive: Joi.boolean().default(true),
  }),
};

const getLocations = {
  query: Joi.object().keys({
    tenantId: Joi.string().custom(objectId),
    locationType: Joi.string(),
    isActive: Joi.boolean(),
    search: Joi.string(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getLocation = {
  params: Joi.object().keys({
    locationId: Joi.string().custom(objectId),
  }),
};

const updateLocation = {
  params: Joi.object().keys({
    locationId: Joi.string().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      name: Joi.string(),
      locationType: Joi.string(),
      address: Joi.string(),
      zipCode: Joi.string(),
      state: Joi.string(),
      isActive: Joi.boolean(),
    })
    .min(1),
};
const deleteLocation = {
  params: Joi.object().keys({
    locationId: Joi.string().custom(objectId),
  }),
};

module.exports = {
  createLocation,
  getLocations,
  getLocation,
  updateLocation,
  deleteLocation,
};
