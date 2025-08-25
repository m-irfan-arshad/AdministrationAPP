const { v4: uuidv4 } = require('uuid');
const httpStatus = require('http-status');
const bcrypt = require('bcryptjs');
const ApiError = require('../utils/ApiError');
const { usersCollection } = require('../lib/firestore');

async function isEmailTaken(email) {
  const snapshot = await usersCollection.where('email', '==', email).limit(1).get();
  return !snapshot.empty;
}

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

  const newId = uuidv4();
  const docRef = usersCollection.doc(newId);
  await docRef.set(newUser);
  const snapshot = await docRef.get();
  return { id: snapshot.id, ...snapshot.data() };
};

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

async function getUserById(id) {
  const doc = await usersCollection.doc(id).get();
  if (!doc.exists) {
    return null;
  }
  // exclude password field
  return { id: doc.id, ...doc.data(), password: undefined };
}

async function getUserByEmail(email) {
  const snapshot = await usersCollection.where('email', '==', email).limit(1).get();
  if (snapshot.empty) {
    return null;
  }

  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data(), password: undefined };
}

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

async function deleteUserById(userId) {
  const doc = await usersCollection.doc(userId).get();
  if (!doc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  await usersCollection.doc(userId).delete();
  return user;
}

async function isPasswordMatch(userId, password) {
  const doc = await usersCollection.doc(userId).get();
  if (!doc.exists) {
    return false; // or throw an error if preferred
  }

  const user = doc.data();
  return bcrypt.compare(password, user.password);
}

async function setPassword(userId, newPassword) {
  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 8);
  await usersCollection.doc(userId).update({ password: hashedPassword });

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
