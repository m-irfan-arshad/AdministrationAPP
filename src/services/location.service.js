const { v4: uuidv4 } = require('uuid');
const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const { prisma } = require('../client');

async function checkIfLocationNameExists(name, tenantId) {
  const location = await prisma.location.findFirst({
    where: {
      name,
      tenantId,
    },
  });
  return !!location;
}

async function checkIfLocationExists(id) {
  const location = await prisma.location.findUnique({
    where: { id },
  });
  return !!location;
}

async function queryLocations(filter = {}, options = {}) {
  let whereFilters = {};
  for (const [key, value] of Object.entries(filter)) {
    if (value !== undefined && value !== null) {
      whereFilters[key] = { equals: value };
    }
  }

  let where = { ...whereFilters };

  if (options.search) {
    where = {
      AND: [
        whereFilters,
        {
          OR: [
            { name: { contains: options.search, mode: 'insensitive' } },
            { address: { contains: options.search, mode: 'insensitive' } },
          ],
        },
      ],
    };
  }

  const sortBy = options.sortBy || 'createdAt';
  const sortOrder = options.sortOrder === 'desc' ? 'desc' : 'asc';

  const limit = options.limit ? parseInt(options.limit, 10) : 10;
  const page = options.page ? parseInt(options.page, 10) : 1;
  const offset = (page - 1) * limit;

  const [results, totalResults] = await Promise.all([
    prisma.location.findMany({
      where: Object.keys(where).length ? where : undefined,
      orderBy: { [sortBy]: sortOrder },
      skip: offset,
      take: limit,
      include: {
        tenant: true,
        createdBy: true,
      },
    }),
    prisma.location.count({
      where: Object.keys(where).length ? where : undefined,
    }),
  ]);

  return {
    results,
    page,
    limit,
    totalResults,
  };
}

async function createLocation(locationData) {
  // Check if tenant exists first
  const tenant = await prisma.tenant.findUnique({
    where: { id: locationData.tenantId },
  });

  if (!tenant) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Tenant not found');
  }

  // Check if location name already exists for this tenant
  const nameExists = await checkIfLocationNameExists(locationData.name, locationData.tenantId);
  if (nameExists) {
    throw new ApiError(httpStatus.CONFLICT, 'Location with this name already exists for this tenant');
  }

  const location = await prisma.location.create({
    data: locationData,
  });

  return location;
}

async function getLocationById(locationId) {
  const location = await prisma.location.findUnique({
    where: { id: locationId },
    include: {
      tenant: true,
      createdBy: true,
    },
  });

  if (!location) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Location not found');
  }

  return location;
}

async function updateLocation(locationId, updateData) {
  const exists = await checkIfLocationExists(locationId);
  if (!exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Location not found');
  }

  // Check if name is being updated and if it conflicts with existing location
  if (updateData.name && updateData.name !== location.name) {
    const nameExists = await checkIfLocationNameExists(updateData.name, location.tenantId);
    if (nameExists) {
      throw new ApiError(httpStatus.CONFLICT, 'Location with this name already exists for this tenant');
    }
  }

  const updatedLocation = await prisma.location.update({
    where: { id: locationId },
    data: updateData,
    include: {
      tenant: true,
      createdBy: true,
    },
  });

  return updatedLocation;
}

async function deleteLocation(locationId) {
  const exists = await checkIfLocationExists(locationId);
  if (!exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Location not found');
  }

  await prisma.location.delete({
    where: { id: locationId },
  });

  return { id: locationId };
}

module.exports = {
  queryLocations,
  createLocation,
  getLocationById,
  updateLocation,
  deleteLocation,
};
