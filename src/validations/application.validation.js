const Joi = require('joi');
const { objectId, string } = require('./custom.validation');

const createApplication = {
  body: Joi.object().keys({
    name: Joi.string().required().min(3).max(150).custom(string),
    isActive: Joi.boolean().required(),
  }),
};

const getApplications = {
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

const getApplication = {
  params: Joi.object().keys({
    applicationId: Joi.string().custom(objectId),
  }),
};

const updateApplication = {
  params: Joi.object().keys({
    applicationId: Joi.required().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      name: Joi.string().min(3).max(150).custom(string),
      isActive: Joi.boolean(),
    })
    .min(1),
};

const deleteApplication = {
  params: Joi.object().keys({
    applicationId: Joi.string().custom(objectId),
  }),
};

module.exports = {
  createApplication,
  getApplications,
  getApplication,
  updateApplication,
  deleteApplication,
};
