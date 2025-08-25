const { v4: uuidv4 } = require('uuid');
const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const { permissionsCollection } = require('../lib/firestore');

async function queryPermissions(filter = {}, options = {}) {
  let query = permissionsCollection;

  for (const [key, value] of Object.entries(filter)) {
    query = query.where(key, '==', value);
  }

  if (options.sortBy) {
    const [field, order] = options.sortBy.split(':');
    query = query.orderBy(field, order === 'desc' ? 'desc' : 'asc');
  }
  const countSnapshot = await query.get();
  const totalResults = countSnapshot.size;

  // Apply pagination
  const limit = options.limit ? parseInt(options.limit, 10) : 10;
  const page = options.page ? parseInt(options.page, 10) : 1;
  const offset = (page - 1) * limit;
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

async function checkIfPermissionExists(resourceType, resourceId, userId, role) {
  const snapshot = await permissionsCollection
    .where('resourceType', '==', resourceType)
    .where('resourceId', '==', resourceId)
    .where('userId', '==', userId)
    .where('role', '==', role)
    .get();
  return !snapshot.empty;
}

async function createPermission(permissionData) {
  const exists = await checkIfPermissionExists(
    permissionData.resourceType,
    permissionData.resourceId,
    permissionData.userId,
    permissionData.role
  );
  if (exists) {
    throw new ApiError(httpStatus.CONFLICT, 'Permission already exists');
  }
  const newId = uuidv4();
  const now = new Date();
  const newPermission = { ...permissionData, createdAt: now, updatedAt: now };
  const docRef = permissionsCollection.doc(newId);
  await docRef.set(newPermission);
  const snapshot = await docRef.get();
  return { id: snapshot.id, ...snapshot.data() };
}

async function getPermissionById(permissionId) {
  const permissionDoc = await permissionsCollection.doc(permissionId).get();
  if (!permissionDoc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Permission not found');
  }
  return { id: permissionDoc.id, ...permissionDoc.data() };
}

async function updatePermission(permissionId, updateData) {
  const permissionRef = permissionsCollection.doc(permissionId);
  const permissionDoc = await permissionRef.get();
  if (!permissionDoc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Permission not found');
  }
  await permissionRef.update(updateData);
  return { id: permissionId, ...updateData };
}

async function deletePermission(permissionId) {
  const permissionRef = permissionsCollection.doc(permissionId);
  const permissionDoc = await permissionRef.get();
  if (!permissionDoc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Permission not found');
  }
  await permissionRef.delete();
  return { id: permissionId };
}

module.exports = {
  queryPermissions,
  createPermission,
  getPermissionById,
  updatePermission,
  deletePermission,
};
