const { v4: uuidv4 } = require('uuid');
const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const { tenantsCollection } = require('../lib/firestore');

async function queryTenants(filter = {}, options = {}) {
  let query = tenantsCollection;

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

async function checkIfTenantExists(name) {
  const snapshot = await tenantsCollection.where('name', '==', name).limit(1).get();
  return !snapshot.empty;
}

async function createTenant(tenantData) {
  const exists = await checkIfTenantExists(tenantData.name);
  if (exists) {
    throw new ApiError(httpStatus.CONFLICT, 'Tenant already exists');
  }
  const newId = uuidv4();
  const now = new Date();
  const newTenant = { ...tenantData, createdAt: now, updatedAt: now };
  const docRef = tenantsCollection.doc(newId);
  await docRef.set(newTenant);
  const snapshot = await docRef.get();
  return { id: snapshot.id, ...snapshot.data() };
}

async function getTenantById(tenantId) {
  const tenantDoc = await tenantsCollection.doc(tenantId).get();
  if (!tenantDoc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Tenant not found');
  }
  return { id: tenantDoc.id, ...tenantDoc.data() };
}

async function updateTenant(tenantId, updateData) {
  const tenantRef = tenantsCollection.doc(tenantId);
  const tenantDoc = await tenantRef.get();
  if (!tenantDoc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Tenant not found');
  }
  const exists = await checkIfTenantExists(updateData.name);
  if (exists) {
    throw new ApiError(httpStatus.CONFLICT, 'Tenant already exists');
  }
  await tenantRef.update(updateData);
  return { id: tenantId, ...updateData };
}

async function deleteTenant(tenantId) {
  const tenantRef = tenantsCollection.doc(tenantId);
  const tenantDoc = await tenantRef.get();
  if (!tenantDoc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Tenant not found');
  }
  await tenantRef.delete();
  return { id: tenantId };
}

module.exports = {
  queryTenants,
  createTenant,
  getTenantById,
  updateTenant,
  deleteTenant,
};
