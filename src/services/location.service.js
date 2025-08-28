const { v4: uuidv4 } = require('uuid');
const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const { locationCollection } = require('../lib/firestore');

async function createLocation(tenantId, locationData) {
    if (!tenantId) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'tenantId is required');
  }
  const newId = uuidv4();
  const now = new Date().toISOString();
  const newLocation = {
    locationId: newId,
    tenantId: tenantId,
    name: locationData.name,
    locationType: locationData.locationType,
    address: locationData.address,
    zip: locationData.zip,
    state: locationData.state,
    active: locationData.active !== undefined && locationData.active !== null ? locationData.active : true,
    createdAt: now,
    updatedAt: now,
    updatedBy: locationData.updatedBy || null,
  };
  const docRef = locationCollection.doc(newId);
  await docRef.set(newLocation);
  const snapshot = await docRef.get();
  return { id: snapshot.id, ...snapshot.data() };
}

async function updateLocation(id, updateData) {
    const docRef = locationCollection.doc(id);
    const snapshot = await docRef.get();
    if (!snapshot.exists) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Location not found');
    }
    const now = new Date().toISOString();
    await docRef.update({ ...updateData, updated_at: now });
    const updatedSnapshot = await docRef.get();
    return { id: updatedSnapshot.id, ...updatedSnapshot.data() };
}
async function deleteLocation(id) {
    const docRef = locationCollection.doc(id);
    const snapshot = await docRef.get();
    if (!snapshot.exists) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Location not found');
    }
    await docRef.delete();
    return { id };
}
async function getLocationById(id) {
    const docRef = locationCollection.doc(id);
    const snapshot = await docRef.get();
    if (!snapshot.exists) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Location not found');
    }
    return { id: snapshot.id, ...snapshot.data() };
}
async function getLocationsByFilter(tenant_id, locationType) {
    if (!tenant_id) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'tenant_id is required');
    }
    let query = locationCollection.where('tenant_id', '==', tenant_id);
    if (locationType) {
        query = query.where('locationType', '==', locationType);
    }
    const snapshot = await query.get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}
async function getAllLocations() {
    const snapshot = await locationCollection.get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}


module.exports = {
    createLocation,
    updateLocation,
    deleteLocation,
    getLocationById,
    getLocationsByFilter,
    getAllLocations,
};