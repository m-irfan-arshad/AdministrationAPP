const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createLocation = {
    body: Joi.object().keys({
        name: Joi.string().required(),
        locationType: Joi.string().required(),
        address: Joi.string().required(),
        zip: Joi.string().required(),
        state: Joi.string().required(),
        isActive: Joi.boolean().default(true),
        updatedBy: Joi.string().custom(objectId)
    })
};

const getLocation = {
    params: Joi.object().keys({
        locationId: Joi.string().custom(objectId)
    })
};

const updateLocation = {
    params: Joi.object().keys({
        locationId: Joi.string().custom(objectId)
    }),
    body: Joi.object()
        .keys({
            name: Joi.string(),
            locationType: Joi.string(),
            address: Joi.string(),
            zip: Joi.string(),
            State: Joi.string(),
            active: Joi.boolean(),
            updatedBy: Joi.string().custom(objectId)
        })
        .min(1)
};
const deleteLocation = {
    params: Joi.object().keys({
        locationId: Joi.string().custom(objectId)
    })
};

module.exports = {
    createLocation,
    getLocation,
    updateLocation,
    deleteLocation
};