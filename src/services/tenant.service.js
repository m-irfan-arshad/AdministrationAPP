const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const { prisma } = require('../client');

async function queryTenants(filter = {}, options = {}) {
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
          OR: [
            { name: { contains: options.search, mode: 'insensitive' } },
            { tenantKey: { contains: options.search, mode: 'insensitive' } },
          ],
        },
      ],
    };
  }

  const sortBy = options.sortBy || 'createdAt';
  const sortOrder = options.sortOrder === 'desc' ? 'desc' : 'asc';

  const limit = options.limit ? parseInt(options.limit, 10) : 10;
  const page = options.page ? parseInt(options.page, 10) : 1;

  let results = await prisma.tenant.findMany({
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

async function checkIfTenantExists(name, tenantKey) {
  const tenant = await prisma.tenant.findFirst({
    where: {
      OR: [{ name }, { tenantKey }],
    },
  });
  return !!tenant;
}
async function createTenant(tenantData) {
  const exists = await checkIfTenantExists(tenantData.name, tenantData.tenantKey);
  if (exists) {
    throw new ApiError(httpStatus.CONFLICT, 'Tenant already exists');
  }
  const tenant = await prisma.tenant.create({
    data: tenantData,
  });
  return tenant;
}

async function getTenantById(tenantId) {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
  });
  if (!tenant) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Tenant not found');
  }
  return tenant;
}

async function updateTenant(tenantId, updateData) {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
  });
  if (!tenant) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Tenant not found');
  }
  const exists = await checkIfTenantExists(updateData.name, updateData.tenantKey);
  if (exists) {
    throw new ApiError(httpStatus.CONFLICT, 'Tenant already exists');
  }
  await prisma.tenant.update({
    where: { id: tenantId },
    data: updateData,
  });
  return { id: tenantId, ...updateData };
}

async function deleteTenant(tenantId) {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
  });
  if (!tenant) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Tenant not found');
  }
  await prisma.tenant.delete({
    where: { id: tenantId },
  });
  return tenant;
}

module.exports = {
  queryTenants,
  createTenant,
  getTenantById,
  updateTenant,
  deleteTenant,
};
