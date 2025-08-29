const httpStatus = require('http-status');
const bcrypt = require('bcryptjs');
const ApiError = require('../utils/ApiError');
const { prisma } = require('../client');

async function isEmailTaken(email) {
  const user = await prisma.user.findUnique({
    where: { email },
  });
  return !!user;
}

const createUser = async (userBody) => {
  if (await isEmailTaken(userBody.email)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }

  userBody.password = await bcrypt.hash(userBody.password, 8);
  const newUser = {
    ...userBody,
  };

  const createdUser = await prisma.user.create({
    data: newUser,
  });

  return { ...createdUser, password: undefined };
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

async function getUserById(id) {
  const user = await prisma.user.findUnique({
    where: { id },
  });
  if (!user) {
    return null;
  }
  return { ...user, password: undefined };
}

async function getUserByEmail(email) {
  const user = await prisma.user.findUnique({
    where: { email },
  });
  if (!user) {
    return null;
  }
  return { ...user, password: undefined };
}

async function updateUserById(userId, updateBody) {
  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  if (updateBody.email && (await isEmailTaken(updateBody.email))) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      ...updateBody,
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
