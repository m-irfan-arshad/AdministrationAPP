const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const { prisma } = require('../client');
const { applicationService } = require('.');

async function queryApplicationAccessDefinitions(applicationId, filter = {}, options = {}) {
  let whereFilters = {};
  for (const [key, value] of Object.entries(filter)) {
    if (value !== undefined && value !== null) {
      whereFilters[key] =
        typeof value === 'string'
          ? { contains: value, mode: 'insensitive' } // better for text fields
          : { equals: value };
    }
  }
  if (applicationId) {
    whereFilters.applicationId = { equals: applicationId };
  }

  let where = { ...whereFilters };

  if (options.search) {
    where = {
      AND: [
        whereFilters,
        {
          OR: [
            { name: { contains: options.search, mode: 'insensitive' } },
            { description: { contains: options.search, mode: 'insensitive' } },
          ],
        },
      ],
    };
  }

  const sortBy = options.sortBy || 'createdAt';
  const sortOrder = options.sortOrder === 'desc' ? 'desc' : 'asc';

  const limit = options.limit ? parseInt(options.limit, 10) : 10;
  const page = options.page ? parseInt(options.page, 10) : 1;

  let results = await prisma.applicationAccessDefinition.findMany({
    where: Object.keys(where).length ? where : undefined,
    orderBy: { [sortBy]: sortOrder },
  });
  const totalResults = results.length;

  return {
    results,
    page,
    limit,
    totalResults,
  };
}

async function checkIfApplicationAccessDefinitionExists(applicationId, name) {
  const applicationAccessDefinitions = await prisma.applicationAccessDefinition.findMany({
    where: {
      applicationId,
      name,
    },
  });
  return applicationAccessDefinitions.length > 0;
}

async function createApplicationAccessDefinition(applicationAccessDefinitionData) {
  const { applicationId, name } = applicationAccessDefinitionData;
  const exists = await checkIfApplicationAccessDefinitionExists(applicationId, name);
  if (exists) {
    throw new ApiError(httpStatus.CONFLICT, 'ApplicationAccessDefinition already exists');
  }
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });
  if (!application) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Application not found');
  }
  const newData = { ...applicationAccessDefinitionData, applicationId: undefined };
  const applicationAccessDefinition = await prisma.applicationAccessDefinition.create({
    data: {
      ...newData,
      application: {
        connect: { id: applicationId },
      },
    },
  });
  return applicationAccessDefinition;
}

async function getApplicationAccessDefinitionById(applicationAccessDefinitionId) {
  const applicationAccessDefinition = await prisma.applicationAccessDefinition.findUnique({
    where: { id: applicationAccessDefinitionId },
  });
  if (!applicationAccessDefinition) {
    throw new ApiError(httpStatus.NOT_FOUND, 'ApplicationAccessDefinition not found');
  }
  return applicationAccessDefinition;
}

async function updateApplicationAccessDefinition(applicationAccessDefinitionId, updateData) {
  const applicationAccessDefinition = await prisma.applicationAccessDefinition.findUnique({
    where: { id: applicationAccessDefinitionId },
  });
  if (!applicationAccessDefinition) {
    throw new ApiError(httpStatus.NOT_FOUND, 'ApplicationAccessDefinition not found');
  }
  const exists = await checkIfApplicationAccessDefinitionExists(applicationAccessDefinition.applicationId, updateData.name);
  if (exists) {
    throw new ApiError(httpStatus.CONFLICT, 'ApplicationAccessDefinition already exists');
  }
  await prisma.applicationAccessDefinition.update({
    where: { id: applicationAccessDefinitionId },
    data: {
      ...updateData,
      application: updateData.applicationId ? { connect: { id: updateData.applicationId } } : undefined,
    },
  });
  return { id: applicationAccessDefinitionId, ...updateData };
}

async function deleteApplicationAccessDefinition(applicationAccessDefinitionId) {
  const applicationAccessDefinition = await prisma.applicationAccessDefinition.findUnique({
    where: { id: applicationAccessDefinitionId },
  });
  if (!applicationAccessDefinition) {
    throw new ApiError(httpStatus.NOT_FOUND, 'ApplicationAccessDefinition not found');
  }
  await prisma.applicationAccessDefinition.delete({
    where: { id: applicationAccessDefinitionId },
  });
  return applicationAccessDefinition;
}

module.exports = {
  queryApplicationAccessDefinitions,
  createApplicationAccessDefinition,
  getApplicationAccessDefinitionById,
  updateApplicationAccessDefinition,
  deleteApplicationAccessDefinition,
};
