const { v4: uuidv4 } = require('uuid');
const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const { applicationAccessDefinitionsCollection } = require('../lib/firestore');

async function queryApplicationAccessDefinitions(applicationId, filter = {}, options = {}) {
  let query = applicationAccessDefinitionsCollection.where('applicationId', '==', applicationId);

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

async function checkIfApplicationAccessDefinitionExists(applicationId, description) {
  const snapshot = await applicationAccessDefinitionsCollection
    .where('applicationId', '==', applicationId)
    .where('description', '==', description)
    .limit(1)
    .get();
  return !snapshot.empty;
}

async function createApplicationAccessDefinition(applicationAccessDefinitionData) {
  const { applicationId, description } = applicationAccessDefinitionData;
  const exists = await checkIfApplicationAccessDefinitionExists(applicationId, description);
  if (exists) {
    throw new ApiError(httpStatus.CONFLICT, 'ApplicationAccessDefinition already exists');
  }
  const newId = uuidv4();
  const now = new Date();
  const newApplicationAccessDefinition = { ...applicationAccessDefinitionData, createdAt: now, updatedAt: now };
  const docRef = applicationAccessDefinitionsCollection.doc(newId);
  await docRef.set(newApplicationAccessDefinition);
  const snapshot = await docRef.get();
  return { id: snapshot.id, ...snapshot.data() };
}

async function getApplicationAccessDefinitionById(applicationAccessDefinitionId) {
  const applicationAccessDefinitionDoc = await applicationAccessDefinitionsCollection
    .doc(applicationAccessDefinitionId)
    .get();
  if (!applicationAccessDefinitionDoc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'ApplicationAccessDefinition not found');
  }
  return { id: applicationAccessDefinitionDoc.id, ...applicationAccessDefinitionDoc.data() };
}

async function updateApplicationAccessDefinition(applicationAccessDefinitionId, updateData) {
  const applicationAccessDefinitionRef = applicationAccessDefinitionsCollection.doc(applicationAccessDefinitionId);
  const applicationAccessDefinitionDoc = await applicationAccessDefinitionRef.get();
  if (!applicationAccessDefinitionDoc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'ApplicationAccessDefinition not found');
  }
  const exists = await checkIfApplicationAccessDefinitionExists(
    applicationAccessDefinitionDoc.data().applicationId,
    updateData.description
  );
  if (exists) {
    throw new ApiError(httpStatus.CONFLICT, 'ApplicationAccessDefinition already exists');
  }
  await applicationAccessDefinitionRef.update(updateData);
  return { id: applicationAccessDefinitionId, ...updateData };
}

async function deleteApplicationAccessDefinition(applicationAccessDefinitionId) {
  const applicationAccessDefinitionRef = applicationAccessDefinitionsCollection.doc(applicationAccessDefinitionId);
  const applicationAccessDefinitionDoc = await applicationAccessDefinitionRef.get();
  if (!applicationAccessDefinitionDoc.exists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'ApplicationAccessDefinition not found');
  }
  await applicationAccessDefinitionRef.delete();
  return { id: applicationAccessDefinitionId };
}

module.exports = {
  queryApplicationAccessDefinitions,
  createApplicationAccessDefinition,
  getApplicationAccessDefinitionById,
  updateApplicationAccessDefinition,
  deleteApplicationAccessDefinition,
};
