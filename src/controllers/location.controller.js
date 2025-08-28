const httpStatus = require('http-status');
const pick = require('../utils/pick');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { locationService } = require('../services');

exports.getAllLocations = catchAsync(async (req, res) => {
    try {
        const locations = await locationService.getAllLocations();
        res.status(httpStatus.OK).json(locations);
    } catch (error) {
        res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: error.message });
    }
});

exports.getLocationById = async (req, res) => {
    try {
        const location = await locationService.getLocationById(req.params.id);
        if (!location) {
            return res.status(httpStatus.NOT_FOUND).json({ message: 'Location not found' });
        }
        res.status(httpStatus.OK).json(location);
    } catch (error) {
        res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: error.message });
    }
};
exports.getLocationsByFilter = async (req, res) => {
    try {
        const filter = {};
        if (req.query.tenant_id) {
            filter.tenant_id = req.query.tenant_id;
        }
        if (req.query.type) {
            filter.type = req.query.type;
        }
        const locations = await locationService.getLocationsByFilter(filter.tenant_id, filter.type);
        res.status(httpStatus.OK).json(locations);
    } catch (error) {
        res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: error.message });
    }
};

exports.createLocation = async (req, res) => {
    try {
        const newLocation = await locationService.createLocation(req.params.tenant_id,req.body);
        res.status(httpStatus.CREATED).json(newLocation);
    } catch (error) {
        res.status(httpStatus.BAD_REQUEST).json({ message: error.message });
    }
};

exports.updateLocation = async (req, res) => {
    try {
        const updatedLocation = await locationService.updateLocation(req.params.id, req.body);
        if (!updatedLocation) {
            throw new ApiError(httpStatus.NOT_FOUND, 'Location not found');
        }
        res.status(httpStatus.OK).json(updatedLocation);
    } catch (error) {
        res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: error.message });
    }
};

exports.deleteLocation = async (req, res) => {
    try {
        const deleted = await locationService.deleteLocation(req.params.id);
        if (!deleted) {
            return res.status(httpStatus.NOT_FOUND).json({ message: 'Location not found' });
        }
        res.status(204).send();
    } catch (error) {
        res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: error.message });
    }
};