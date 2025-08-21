const httpStatus = require('http-status');
const bcrypt = require('bcryptjs');
const ApiError = require('../utils/ApiError');
const { usersCollection } = require('../lib/firestore');

/**
 * Checks if email is already taken
 * @param {string} email
 * @returns {Promise<boolean>}
 */
async function isEmailTaken(email) {
  const snapshot = await usersCollection.where('email', '==', email).limit(1).get();
  return !snapshot.empty;
}

/**
 * Creates a new user in Firestore
 * @param {Object} userBody - User data
 * @returns {Promise<Object>}
 */
const createUser = async (userBody) => {
  if (await isEmailTaken(userBody.email)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }

  const now = new Date();

  userBody.password = await bcrypt.hash(userBody.password, 8);
  const newUser = {
    ...userBody,
    createdAt: now,
    updatedAt: now,
  };

  const docRef = await usersCollection.add(newUser);
  const snapshot = await docRef.get();

  return { id: snapshot.id, ...snapshot.data() };
};

/**
 * Query for users with filter, sorting, and pagination
 * @param {Object} filter - Firestore filter (key-value pairs)
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: field:(desc|asc)
 * @param {number} [options.limit=10] - Maximum number of results per page
 * @param {number} [options.page=1] - Current page (1-based index)
 * @returns {Promise<{ results: Array, page: number, limit: number, totalResults: number }>}
 */
async function queryUsers(filter = {}, options = {}) {
  let query = usersCollection;

  // Apply filters
  for (const [key, value] of Object.entries(filter)) {
    query = query.where(key, '==', value);
  }

  // Apply sorting
  if (options.sortBy) {
    const [field, order] = options.sortBy.split(':');
    query = query.orderBy(field, order === 'desc' ? 'desc' : 'asc');
  }

  // Count total documents matching filter (Firestore requires a separate query)
  const countSnapshot = await query.get();
  const totalResults = countSnapshot.size;

  // Apply pagination
  const limit = options.limit ? parseInt(options.limit, 10) : 10;
  const page = options.page ? parseInt(options.page, 10) : 1;
  const offset = (page - 1) * limit;

  // Firestore does not support "offset" directly for large datasets efficiently,
  // but for small pagination it works fine
  query = query.limit(limit).offset(offset);

  const snapshot = await query.get();
  const results = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

  return {
    results,
    page,
    limit,
    totalResults,
  };
}

/**
 * Get user by Firestore document ID
 * @param {string} id - Firestore document ID
 * @returns {Promise<Object|null>} - Returns user object or null if not found
 */
async function getUserById(id) {
  const doc = await usersCollection.doc(id).get();
  if (!doc.exists) {
    return null;
  }
  return { id: doc.id, ...doc.data() };
}

/**
 * Get user by email
 * @param {string} email - User's email address
 * @returns {Promise<Object|null>} - Returns user object or null if not found
 */
async function getUserByEmail(email) {
  const snapshot = await usersCollection.where('email', '==', email).limit(1).get();
  if (snapshot.empty) {
    return null;
  }

  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() };
}
/**
 * Update user by ID
 * @param {string} userId - Firestore document ID
 * @param {Object} updateBody - Fields to update
 * @returns {Promise<Object>}
 */
async function updateUserById(userId, updateBody) {
  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  if (updateBody.email && (await isEmailTaken(updateBody.email))) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }

  const updatedData = {
    ...updateBody,
    updatedAt: new Date(),
  };

  await usersCollection.doc(userId).update(updatedData);

  const updatedUser = await getUserById(userId);
  return updatedUser;
}

/**
 * Delete user by ID
 * @param {string} userId - Firestore document ID
 * @returns {Promise<Object>}
 */
async function deleteUserById(userId) {
  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  await usersCollection.doc(userId).delete();
  return user;
}

/**
 * Checks if a password matches the hashed password of a Firestore user
 * @param {string} userId - Firestore document ID
 * @param {string} password - Plain text password to check
 * @returns {Promise<boolean>}
 */
async function isPasswordMatch(userId, password) {
  const doc = await usersCollection.doc(userId).get();
  if (!doc.exists) {
    return false; // or throw an error if preferred
  }

  const user = doc.data();
  return bcrypt.compare(password, user.password);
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
};
