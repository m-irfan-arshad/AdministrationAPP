const { v4: uuidv4 } = require('uuid');
const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const { roleCollection } = require('../lib/firestore');

async function queryRole(filter = {}, options = {}) {
  let query = roleCollection;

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

async function checkIfRoleNameExists(name) {
  const snapshot = await roleCollection.where('name', '==', name).limit(1).get();
  return !snapshot.empty;
}

async function checkIfRoleDefaultApplicationAccessDefinitionExists(defaultApplicationAccessDefinition) {
  const snapshot = await roleCollection
    .where('defaultApplicationAccessDefinition', '==', defaultApplicationAccessDefinition)
    .limit(1)
    .get();
  return !snapshot.empty;
}

async function createRole(roleData) {
  const nameExists = await checkIfRoleNameExists(roleData.name);
  const defaultAccessExists = await checkIfRoleDefaultApplicationAccessDefinitionExists(
    roleData.defaultApplicationAccessDefinition
  );
  if (nameExists) {
    throw new ApiError(httpStatus.CONFLICT, 'Role already exists');
  }
  if (defaultAccessExists) {
    throw new ApiError(httpStatus.CONFLICT, 'Role with this default application access definition already exists');
  }
  const newId = uuidv4();
  const now = new Date();
  const newRole = { ...roleData, createdAt: now, updatedAt: now };
  const docRef = roleCollection.doc(newId);
  await docRef.set(newRole);
  const snapshot = await docRef.get();
  return { id: snapshot.id, ...snapshot.data() };
}

async function getRoleById(roleId) {
  const roleDoc = await roleCollection.doc(roleId).get();
  if (!roleDoc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Role not found');
  }
  return { id: roleDoc.id, ...roleDoc.data() };
}

async function updateRole(roleId, updateData) {
  const roleRef = roleCollection.doc(roleId);
  const roleDoc = await roleRef.get();
  if (!roleDoc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Role not found');
  }
  if (updateData.name) {
    const nameExists = await checkIfRoleNameExists(updateData.name);
    if (nameExists) {
      throw new ApiError(httpStatus.CONFLICT, 'Role already exists');
    }
  }
  if (updateData.defaultApplicationAccessDefinition) {
    const defaultAccessExists = await checkIfRoleDefaultApplicationAccessDefinitionExists(
      updateData.defaultApplicationAccessDefinition
    );
    if (defaultAccessExists) {
      throw new ApiError(httpStatus.CONFLICT, 'Role with this default application access definition already exists');
    }
  }
  await roleRef.update(updateData);
  return { id: roleId, ...updateData };
}

async function deleteRole(roleId) {
  const roleRef = roleCollection.doc(roleId);
  const roleDoc = await roleRef.get();
  if (!roleDoc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Role not found');
  }
  await roleRef.delete();
  return { id: roleId };
}

module.exports = {
  queryRole,
  createRole,
  getRoleById,
  updateRole,
  deleteRole,
};
