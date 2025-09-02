const { v4: uuidv4 } = require('uuid');
const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const { prisma } = require('../client');

async function queryRole(filter = {}, options = {}) {
  let whereFilters = {};
  for (const [key, value] of Object.entries(filter)) {
    if (value !== undefined && value !== null) {
      whereFilters[key] = { equals: value };
    }
  }

  const sortBy = options.sortBy || 'createdAt';
  const sortOrder = options.sortOrder === 'desc' ? 'desc' : 'asc';

  const limit = options.limit ? parseInt(options.limit, 10) : 10;
  const page = options.page ? parseInt(options.page, 10) : 1;
  const offset = (page - 1) * limit;

  const [results, totalResults] = await Promise.all([
    prisma.role.findMany({
      where: Object.keys(whereFilters).length ? whereFilters : undefined,
      orderBy: { [sortBy]: sortOrder },
      skip: offset,
      take: limit,
      include: {
        applicationAccessDefinitions: true,
      },
    }),
    prisma.role.count({
      where: Object.keys(whereFilters).length ? whereFilters : undefined,
    }),
  ]);

  return {
    results,
    page,
    limit,
    totalResults,
  };
}

async function checkIfRoleNameExists(name) {
  const role = await prisma.role.findUnique({
    where: { name },
  });
  return !!role;
}

async function checkIfRoleDefaultApplicationAccessDefinitionExists(defaultApplicationAccessDefinition) {
  const role = await prisma.role.findFirst({
    where: {
      applicationAccessDefinitions: {
        some: {
          id: defaultApplicationAccessDefinition,
        },
      },
    },
  });
  return !!role;
}

async function createRole(roleData) {
  const nameExists = await checkIfRoleNameExists(roleData.name);
  if (nameExists) {
    throw new ApiError(httpStatus.CONFLICT, 'Role already exists');
  }

  const role = await prisma.role.create({
    data: {
      name: roleData.name,
      roleType: roleData.roleType || 'INTERNAL',
      applicationAccessDefinitions: roleData.defaultApplicationAccessDefinition
        ? {
            connect: [{ id: roleData.defaultApplicationAccessDefinition }],
          }
        : undefined,
    },
    include: {
      applicationAccessDefinitions: true,
    },
  });

  return role;
}

async function getRoleById(roleId) {
  const role = await prisma.role.findUnique({
    where: { id: roleId },
    include: {
      applicationAccessDefinitions: true,
    },
  });

  if (!role) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Role not found');
  }

  return role;
}

async function updateRole(roleId, updateData) {
  const role = await prisma.role.findUnique({
    where: { id: roleId },
  });

  if (!role) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Role not found');
  }

  if (updateData.name) {
    const nameExists = await checkIfRoleNameExists(updateData.name);
    if (nameExists) {
      throw new ApiError(httpStatus.CONFLICT, 'Role already exists');
    }
  }

  const updatedRole = await prisma.role.update({
    where: { id: roleId },
    data: {
      name: updateData.name,
      roleType: updateData.roleType,
      applicationAccessDefinitions: updateData.defaultApplicationAccessDefinition
        ? {
            set: [{ id: updateData.defaultApplicationAccessDefinition }],
          }
        : undefined,
    },
    include: {
      applicationAccessDefinitions: true,
    },
  });

  return updatedRole;
}

async function deleteRole(roleId) {
  const role = await prisma.role.findUnique({
    where: { id: roleId },
  });

  if (!role) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Role not found');
  }

  await prisma.role.delete({
    where: { id: roleId },
  });

  return { id: roleId };
}

module.exports = {
  queryRole,
  createRole,
  getRoleById,
  updateRole,
  deleteRole,
};
