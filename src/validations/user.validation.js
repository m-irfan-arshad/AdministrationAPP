const Joi = require('joi');
const { password, objectId, name } = require('./custom.validation');

const createUser = {
  body: Joi.object().keys({
    firstName: Joi.string().required().min(3).max(150).custom(name).trim(),
    middleName: Joi.string().min(3).max(150).custom(name).trim(),
    lastName: Joi.string().required().min(3).max(150).custom(name).trim(),
    email: Joi.string().required().email().max(150).trim(),
    role: Joi.string().required().valid('user', 'admin'),
    isActive: Joi.boolean().required(),
    tenants: Joi.array().items(Joi.string().custom(objectId)),
    locations: Joi.array().items(Joi.string().custom(objectId)),
    roles: Joi.array().items(Joi.string().custom(objectId)),
    applicationAccessDefinitions: Joi.array().items(Joi.string().custom(objectId)),
  }),
};

const getUsers = {
  query: Joi.object().keys({
    name: Joi.string(),
    role: Joi.string(),
    isActive: Joi.boolean(),
    search: Joi.string(),
    sortBy: Joi.string().valid('name', 'email', 'role', 'isActive'),
    sortOrder: Joi.string().valid('asc', 'desc'),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getUser = {
  params: Joi.object().keys({
    userId: Joi.string().custom(objectId),
  }),
};

const updateUser = {
  params: Joi.object().keys({
    userId: Joi.required().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      firstName: Joi.string().min(3).max(150).trim(),
      middleName: Joi.string().min(3).max(150).trim(),
      lastName: Joi.string().min(3).max(150).trim(),
      email: Joi.string().email().max(150).trim(),
      role: Joi.string().valid('user', 'admin'),
      isActive: Joi.boolean(),
      tenants: Joi.array().items(Joi.string().custom(objectId)),
      locations: Joi.array().items(Joi.string().custom(objectId)),
      roles: Joi.array().items(Joi.string().custom(objectId)),
      applicationAccessDefinitions: Joi.array().items(Joi.string().custom(objectId)),
    })
    .min(1),
};

const deleteUser = {
  params: Joi.object().keys({
    userId: Joi.string().custom(objectId),
  }),
};

const setPassword = {
  params: Joi.object().keys({
    userId: Joi.string().custom(objectId),
  }),
  body: Joi.object().keys({
    password: Joi.string().required().custom(password),
  }),
};

module.exports = {
  createUser,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  setPassword,
};
