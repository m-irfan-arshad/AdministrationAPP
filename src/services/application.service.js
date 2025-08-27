const { v4: uuidv4 } = require('uuid');
const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const { applicationsCollection } = require('../lib/firestore');

async function queryApplications(filter = {}, options = {}) {
  let query = applicationsCollection;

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

async function checkIfApplicationExists(name) {
  const snapshot = await applicationsCollection.where('name', '==', name).limit(1).get();
  return !snapshot.empty;
}

async function createApplication(applicationData) {
  const exists = await checkIfApplicationExists(applicationData.name);
  if (exists) {
    throw new ApiError(httpStatus.CONFLICT, 'Application already exists');
  }
  const newId = uuidv4();
  const now = new Date();
  const newApplication = { ...applicationData, createdAt: now, updatedAt: now };
  const docRef = applicationsCollection.doc(newId);
  await docRef.set(newApplication);
  const snapshot = await docRef.get();
  return { id: snapshot.id, ...snapshot.data() };
}

async function getApplicationById(applicationId) {
  const applicationDoc = await applicationsCollection.doc(applicationId).get();
  if (!applicationDoc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Application not found');
  }
  return { id: applicationDoc.id, ...applicationDoc.data() };
}

async function updateApplication(applicationId, updateData) {
  const applicationRef = applicationsCollection.doc(applicationId);
  const applicationDoc = await applicationRef.get();
  if (!applicationDoc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Application not found');
  }
  const exists = await checkIfApplicationExists(updateData.name);
  if (exists) {
    throw new ApiError(httpStatus.CONFLICT, 'Application already exists');
  }
  await applicationRef.update(updateData);
  return { id: applicationId, ...updateData };
}

async function deleteApplication(applicationId) {
  const applicationRef = applicationsCollection.doc(applicationId);
  const applicationDoc = await applicationRef.get();
  if (!applicationDoc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Application not found');
  }
  await applicationRef.delete();
  return { id: applicationId };
}

module.exports = {
  queryApplications,
  createApplication,
  getApplicationById,
  updateApplication,
  deleteApplication,
};
