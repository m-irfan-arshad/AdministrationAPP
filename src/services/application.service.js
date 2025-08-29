const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const { prisma } = require('../client');

async function queryApplications(filter = {}, options = {}) {
  let whereFilters = {};
  for (const [key, value] of Object.entries(filter)) {
    if (value !== undefined && value !== null) {
      whereFilters[key] =
        typeof value === 'string'
          ? { contains: value, mode: 'insensitive' } // better for text fields
          : { equals: value };
    }
  }

  let where = { ...whereFilters };

  if (options.search) {
    where = {
      AND: [
        whereFilters,
        {
          OR: [{ name: { contains: options.search, mode: 'insensitive' } }],
        },
      ],
    };
  }

  const sortBy = options.sortBy || 'createdAt';
  const sortOrder = options.sortOrder === 'desc' ? 'desc' : 'asc';

  const limit = options.limit ? parseInt(options.limit, 10) : 10;
  const page = options.page ? parseInt(options.page, 10) : 1;

  let results = await prisma.application.findMany({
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

async function checkIfApplicationExists(name) {
  const application = await prisma.application.findUnique({
    where: { name },
  });
  return !!application;
}

async function createApplication(applicationData) {
  const exists = await checkIfApplicationExists(applicationData.name);
  if (exists) {
    throw new ApiError(httpStatus.CONFLICT, 'Application already exists');
  }
  const application = await prisma.application.create({
    data: applicationData,
  });
  return application;
}

async function getApplicationById(applicationId) {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });
  if (!application) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Application not found');
  }
  return application;
}

async function updateApplication(applicationId, updateData) {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });
  if (!application) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Application not found');
  }
  const exists = await checkIfApplicationExists(updateData.name);
  if (exists) {
    throw new ApiError(httpStatus.CONFLICT, 'Application already exists');
  }
  await prisma.application.update({
    where: { id: applicationId },
    data: updateData,
  });
  return { id: applicationId, ...updateData };
}

async function deleteApplication(applicationId) {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });
  if (!application) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Application not found');
  }
  await prisma.application.delete({
    where: { id: applicationId },
  });
  return application;
}

module.exports = {
  queryApplications,
  createApplication,
  getApplicationById,
  updateApplication,
  deleteApplication,checkIfApplicationExists
};
