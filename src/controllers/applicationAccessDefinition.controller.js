const httpStatus = require('http-status');
const pick = require('../utils/pick');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { applicationAccessDefinitionService } = require('../services');

const createApplicationAccessDefinition = catchAsync(async (req, res) => {
  const applicationAccessDefinition = await applicationAccessDefinitionService.createApplicationAccessDefinition({
    ...req.body,
    updateByUserId: req.user.id,
  });
  res.status(httpStatus.CREATED).send(applicationAccessDefinition);
});

const getApplicationAccessDefinitions = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['description', 'active']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await applicationAccessDefinitionService.queryApplicationAccessDefinitions(
    req.params.applicationId,
    filter,
    options
  );
  res.send(result);
});

const getApplicationAccessDefinition = catchAsync(async (req, res) => {
  const applicationAccessDefinition = await applicationAccessDefinitionService.getApplicationAccessDefinitionById(
    req.params.applicationAccessDefinitionId
  );
  if (!applicationAccessDefinition) {
    throw new ApiError(httpStatus.NOT_FOUND, 'ApplicationAccessDefinition not found');
  }
  res.send(applicationAccessDefinition);
});

const updateApplicationAccessDefinition = catchAsync(async (req, res) => {
  const applicationAccessDefinition = await applicationAccessDefinitionService.updateApplicationAccessDefinition(
    req.params.applicationAccessDefinitionId,
    {
      ...req.body,
      updateByUserId: req.user.id,
    }
  );
  res.send(applicationAccessDefinition);
});

const deleteApplicationAccessDefinition = catchAsync(async (req, res) => {
  await applicationAccessDefinitionService.deleteApplicationAccessDefinition(req.params.applicationAccessDefinitionId);
  res.status(httpStatus.NO_CONTENT).send();
});

module.exports = {
  createApplicationAccessDefinition,
  getApplicationAccessDefinitions,
  getApplicationAccessDefinition,
  updateApplicationAccessDefinition,
  deleteApplicationAccessDefinition,
};
