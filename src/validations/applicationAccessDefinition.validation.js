const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createApplicationAccessDefinition = {
  body: Joi.object().keys({
    applicationId: Joi.string().custom(objectId).required(),
    description: Joi.string().required(),
    active: Joi.boolean().required(),
  }),
};

const getApplicationAccessDefinitions = {
  params: Joi.object().keys({
    applicationId: Joi.string().custom(objectId).required(),
  }),
  query: Joi.object().keys({
    active: Joi.boolean(),
    sortBy: Joi.string(),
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
      description: Joi.string(),
      active: Joi.boolean(),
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
