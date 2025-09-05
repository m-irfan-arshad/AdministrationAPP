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
    userBody.tenants = {
      set: existingTenantIds.map((id) => ({ id })),
    };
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
    userBody.locations = {
      set: existingLocationIds.map((id) => ({ id })),
    };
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
    userBody.roles = {
      set: existingRoleIds.map((id) => ({ id })),
    };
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
    userBody.applicationAccessDefinitions = {
      set: existingApplicationAccessDefinitionIds.map((id) => ({ id })),
    };
  }
  return userBody;
}

const createUser = async (userBody) => {
  if (await isEmailTaken(userBody.email)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }

  const updatedUserBody = await validateUserBodyRelations(userBody);

  const userRecord = await admin.auth().createUser({
    email: updatedUserBody.email,
    emailVerified: true,
    disabled: false,
  });

  const createdUser = await prisma.user.create({
    data: {
      ...updatedUserBody,
      firebaseUid: userRecord.uid,
    },
  });

  // send email for setting password

  await admin.auth().generateEmailVerificationLink(userBody.email);
  await admin.auth().sendEmailVerification(userRecord.uid);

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

  if (updateBody.email && (await isEmailTaken(updateBody.email))) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }

  const updatedUserBody = await validateUserBodyRelations(userBody);

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      ...updatedUserBody,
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

async function isPasswordMatch(userId, password) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  if (!user) {
    return false; // or throw an error if preferred
  }

  return bcrypt.compare(password, user.password);
}

async function setPassword(userId, newPassword) {
  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 8);
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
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
  isPasswordMatch,
  isEmailTaken,
  getUserById,
  setPassword,
};
