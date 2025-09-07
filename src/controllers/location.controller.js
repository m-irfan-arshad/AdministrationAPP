const httpStatus = require('http-status');
const pick = require('../utils/pick');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { locationService } = require('../services');

const createLocation = catchAsync(async (req, res) => {
  const location = await locationService.createLocation(
    {
      ...req.body,
      tenant: {
        connect: { id: req.params.tenantId },
      },
      createdBy: {
        connect: { id: req.user.id },
      },
    },
    req.params.tenantId
  );
  res.status(httpStatus.CREATED).send(location);
});

const getLocations = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['tenantId', 'locationType', 'isActive']);
  const options = pick(req.query, ['search', 'sortBy', 'limit', 'page']);

  // Handle tenant_id from query params
  if (req.query.tenant_id) {
    filter.tenantId = req.query.tenant_id;
  }

  const result = await locationService.queryLocations(filter, options);
  res.send(result);
});

const getLocation = catchAsync(async (req, res) => {
  const location = await locationService.getLocationById(req.params.locationId);
  res.send(location);
});

const updateLocation = catchAsync(async (req, res) => {
  const location = await locationService.updateLocation(req.params.locationId, req.body);
  res.send(location);
});

const deleteLocation = catchAsync(async (req, res) => {
  await locationService.deleteLocation(req.params.locationId);
  res.status(httpStatus.NO_CONTENT).send();
});

module.exports = {
  createLocation,
  getLocations,
  getLocation,
  updateLocation,
  deleteLocation,
};
