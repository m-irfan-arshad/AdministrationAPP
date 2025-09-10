const Joi = require('joi');
const { objectId, string } = require('./custom.validation');

const createApplicationAccessDefinition = {
  body: Joi.object().keys({
    applicationId: Joi.string().custom(objectId).required(),
    name: Joi.string().required().min(3).max(150).custom(string),
    description: Joi.string().required(),
    isActive: Joi.boolean().required(),
  }),
};

const getApplicationAccessDefinitions = {
  params: Joi.object().keys({
    applicationId: Joi.string().custom(objectId).required(),
  }),
  query: Joi.object().keys({
    name: Joi.string(),
    isActive: Joi.boolean(),
    search: Joi.string(),
    sortBy: Joi.string().valid('name', 'isActive'),
    sortOrder: Joi.string().valid('asc', 'desc'),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getApplicationAccessDefinition = {
  params: Joi.object().keys({
    applicationAccessDefinitionId: Joi.string().custom(objectId),
  }),
};

const updateApplicationAccessDefinition = {
  params: Joi.object().keys({
    applicationAccessDefinitionId: Joi.required().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      applicationId: Joi.string().custom(objectId),
      name: Joi.string().min(3).max(150).custom(string),
      description: Joi.string(),
      isActive: Joi.boolean(),
    })
    .min(1),
};

const deleteApplicationAccessDefinition = {
  params: Joi.object().keys({
    applicationAccessDefinitionId: Joi.string().custom(objectId),
  }),
};

module.exports = {
  createApplicationAccessDefinition,
  getApplicationAccessDefinitions,
  getApplicationAccessDefinition,
  updateApplicationAccessDefinition,
  deleteApplicationAccessDefinition,
};
