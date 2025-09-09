const httpStatus = require('http-status');
const bcrypt = require('bcryptjs');
const ApiError = require('../utils/ApiError');
const { prisma } = require('../client');
const admin = require('firebase-admin');

async function isEmailTaken(email) {
  const user = await prisma.user.findUnique({
    where: { email },
  });
  return !!user;
}

async function validateUserBodyRelations(userBody) {
  let relations = {};
  if (userBody.tenants && userBody.tenants.length > 0) {
    const existingTenants = await prisma.tenant.findMany({
      where: {
        id: {
          in: userBody.tenants,
        },
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    const existingTenantIds = existingTenants.map((tenant) => tenant.id);
    const invalidTenantIds = userBody.tenants.filter((id) => !existingTenantIds.includes(id));

    if (invalidTenantIds.length > 0) {
      throw new ApiError(httpStatus.BAD_REQUEST, `Invalid tenant IDs: ${invalidTenantIds.join(', ')}`);
    }
    relations.tenants = {
      set: existingTenantIds.map((id) => ({ id })),
    };
  } else if (userBody.tenants && userBody.tenants.length === 0) {
    relations.tenants = {
      set: [],
    };
  } else {
    delete relations.tenants;
  }
  if (userBody.locations && userBody.locations.length > 0) {
    const existingLocations = await prisma.location.findMany({
      where: {
        id: {
          in: userBody.locations,
        },
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    const existingLocationIds = existingLocations.map((location) => location.id);
    const invalidLocationIds = userBody.locations.filter((id) => !existingLocationIds.includes(id));

    if (invalidLocationIds.length > 0) {
      throw new ApiError(httpStatus.BAD_REQUEST, `Invalid location IDs: ${invalidLocationIds.join(', ')}`);
    }
    relations.locations = {
      set: existingLocationIds.map((id) => ({ id })),
    };
  } else if (userBody.locations && userBody.locations.length === 0) {
    relations.locations = {
      set: [],
    };
  } else {
    delete relations.locations;
  }
  if (userBody.roles && userBody.roles.length > 0) {
    const existingRoles = await prisma.role.findMany({
      where: {
        id: {
          in: userBody.roles,
        },
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    const existingRoleIds = existingRoles.map((role) => role.id);
    const invalidRoleIds = userBody.roles.filter((id) => !existingRoleIds.includes(id));

    if (invalidRoleIds.length > 0) {
      throw new ApiError(httpStatus.BAD_REQUEST, `Invalid role IDs: ${invalidRoleIds.join(', ')}`);
    }
    relations.roles = {
      set: existingRoleIds.map((id) => ({ id })),
    };
  } else if (userBody.roles && userBody.roles.length === 0) {
    relations.roles = {
      set: [],
    };
  } else {
    delete relations.roles;
  }
  if (userBody.applicationAccessDefinitions && userBody.applicationAccessDefinitions.length > 0) {
    const existingApplicationAccessDefinitions = await prisma.applicationAccessDefinition.findMany({
      where: {
        id: {
          in: userBody.applicationAccessDefinitions,
        },
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    const existingApplicationAccessDefinitionIds = existingApplicationAccessDefinitions.map((definition) => definition.id);
    const invalidApplicationAccessDefinitionIds = userBody.applicationAccessDefinitions.filter(
      (id) => !existingApplicationAccessDefinitionIds.includes(id)
    );

    if (invalidApplicationAccessDefinitionIds.length > 0) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Invalid application access definition IDs: ${invalidApplicationAccessDefinitionIds.join(', ')}`
      );
    }
    relations.applicationAccessDefinitions = {
      set: existingApplicationAccessDefinitionIds.map((id) => ({ id })),
    };
  } else if (userBody.applicationAccessDefinitions && userBody.applicationAccessDefinitions.length === 0) {
    relations.applicationAccessDefinitions = {
      set: [],
    };
  } else {
    delete relations.applicationAccessDefinitions;
  }
  return relations;
}

const createUser = async (userBody) => {
  if (
    (await isEmailTaken(userBody.email)) ||
    (await admin
      .auth()
      .getUserByEmail(userBody.email)
      .catch(() => null))
  ) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }

  const relationsBody = await validateUserBodyRelations(userBody);

  const userRecord = await admin.auth().createUser({
    email: userBody.email,
    emailVerified: true,
    disabled: false,
  });

  delete userBody.tenants;
  delete userBody.locations;
  delete userBody.roles;
  delete userBody.applicationAccessDefinitions;

  const createdUser = await prisma.user.create({
    data: {
      ...userBody,
      firebaseUid: userRecord.uid,
    },
  });

  await prisma.user.update({
    where: { id: createdUser.id },
    data: {
      ...relationsBody,
    },
  });

  const link = await admin.auth().generatePasswordResetLink(userBody.email);
  console.log(`Password setup link (send this to the user): ${link}`);
  return { ...createdUser };
};

async function queryUsers(filter = {}, options = {}) {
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
            { email: { contains: options.search, mode: 'insensitive' } },
          ],
        },
      ],
    };
  }

  const sortBy = options.sortBy || 'createdAt';
  const sortOrder = options.sortOrder === 'desc' ? 'desc' : 'asc';

  const limit = options.limit ? parseInt(options.limit, 10) : 10;
  const page = options.page ? parseInt(options.page, 10) : 1;

  let results = await prisma.user.findMany({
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

async function getUserById(id, includeRelations = false) {
  const user = await prisma.user.findUnique({
    where: { id },
    include: includeRelations
      ? {
          roles: true,
          applicationAccessDefinitions: true,
          tenants: true,
          locations: true,
        }
      : undefined,
  });
  if (!user) {
    return null;
  }
  return user;
}

async function getUserByFirebaseUid(uid, includeRelations = false) {
  return prisma.user.findUnique({
    where: { firebaseUid: uid },
    include: includeRelations
      ? { roles: true, applicationAccessDefinitions: true, tenants: true, locations: true }
      : undefined,
  });
}

async function getUserByEmail(email) {
  const user = await prisma.user.findUnique({
    where: { email },
  });
  if (!user) {
    return null;
  }
  return user;
}

async function updateUserById(userId, updateBody) {
  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  if (
    updateBody.email &&
    ((await isEmailTaken(updateBody.email)) ||
      (await admin
        .auth()
        .getUserByEmail(updateBody.email)
        .catch(() => null)))
  ) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }

  const relationsBody = await validateUserBodyRelations(updateBody);

  delete updateBody.tenants;
  delete updateBody.locations;
  delete updateBody.roles;
  delete updateBody.applicationAccessDefinitions;

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      ...updateBody,
      ...relationsBody,
    },
  });

  return updatedUser;
}

async function deleteUserById(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  await prisma.user.delete({
    where: { id: userId },
  });
  return user;
}

module.exports = {
  createUser,
  queryUsers,
  getUserById,
  getUserByEmail,
  updateUserById,
  deleteUserById,
  isEmailTaken,
  getUserById,
  getUserByFirebaseUid,
};
