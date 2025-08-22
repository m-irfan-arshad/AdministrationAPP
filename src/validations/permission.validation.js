const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createPermission = {
  body: Joi.object().keys({
    resourceType: Joi.string().required(),
    resourceId: Joi.string().custom(objectId).required(),
    userId: Joi.string().custom(objectId).required(),
    role: Joi.string().valid('read', 'write', 'delete').required(),
    createdBy: Joi.string().custom(objectId).required(),
  }),
};

const getPermissions = {
  query: Joi.object().keys({
    resourceType: Joi.string(),
    resourceId: Joi.string().custom(objectId),
    userId: Joi.string().custom(objectId),
    role: Joi.string().valid('read', 'write', 'delete'),
    createdBy: Joi.string().custom(objectId),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getPermission = {
  params: Joi.object().keys({
    resourceId: Joi.string().custom(objectId),
    userId: Joi.string().custom(objectId),
  }),
};

const updatePermission = {
  params: Joi.object().keys({
    permissionId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object()
    .keys({
      resourceType: Joi.string(),
      resourceId: Joi.string().custom(objectId),
      userId: Joi.string().custom(objectId),
      role: Joi.string().valid('read', 'write', 'delete'),
      createdBy: Joi.string().custom(objectId),
    })
    .min(1),
};

const deletePermission = {
  params: Joi.object().keys({
    resourceId: Joi.string().custom(objectId).required(),
    userId: Joi.string().custom(objectId).required(),
  }),
};

module.exports = {
  createPermission,
  getPermissions,
  getPermission,
  updatePermission,
  deletePermission,
};
