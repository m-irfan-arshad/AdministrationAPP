const { v4: uuidv4 } = require('uuid');
const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const { prisma } = require('../client');

async function createLocation(tenantId, locationData) {
  if (!tenantId) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'tenantId is required');
  }

  // Check if tenant exists first
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
  });

  if (!tenant) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Tenant not found');
  }

  const newLocation = await prisma.location.create({
    data: {
      tenantId: tenantId,
      name: locationData.name,
      locationType: locationData.locationType,
      address: locationData.address,
      zip: locationData.zip,
      state: locationData.state,
      isActive: locationData.active !== undefined ? locationData.active : true,
      createdById: locationData.updatedBy || 'default-user-id', // You'll need to get this from auth context
    },
  });

  return newLocation;
}

async function updateLocation(id, updateData) {
  const location = await prisma.location.findUnique({
    where: { id },
  });

  if (!location) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Location not found');
  }

  const updatedLocation = await prisma.location.update({
    where: { id },
    data: {
      name: updateData.name,
      locationType: updateData.locationType,
      address: updateData.address,
      zip: updateData.zip,
      state: updateData.state,
      isActive: updateData.active,
    },
  });

  return updatedLocation;
}

async function deleteLocation(id) {
  const location = await prisma.location.findUnique({
    where: { id },
  });

  if (!location) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Location not found');
  }

  await prisma.location.delete({
    where: { id },
  });

  return { id };
}

async function getLocationById(id) {
  const location = await prisma.location.findUnique({
    where: { id },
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

async function getLocationsByFilter(tenant_id, locationType) {
  if (!tenant_id) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'tenant_id is required');
  }

  const where = {
    tenantId: tenant_id,
  };

  if (locationType) {
    where.locationType = locationType;
  }

  const locations = await prisma.location.findMany({
    where,
    include: {
      tenant: true,
      createdBy: true,
    },
  });

  return locations;
}

async function getAllLocations() {
  const locations = await prisma.location.findMany({
    include: {
      tenant: true,
      createdBy: true,
    },
  });

  return locations;
}

module.exports = {
  createLocation,
  updateLocation,
  deleteLocation,
  getLocationById,
  getLocationsByFilter,
  getAllLocations,
};
