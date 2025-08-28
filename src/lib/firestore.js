const { Firestore } = require('@google-cloud/firestore');

const firestore = new Firestore({
  projectId: 'mt-hp-s-dev-b7e1',
  databaseId: 'administration', // defaults to '(default)'
});
const usersCollection = firestore.collection('users');
const blacklistedTokensCollection = firestore.collection('blacklistedTokens');
const tenantsCollection = firestore.collection('tenants');
const permissionsCollection = firestore.collection('permissions');
const locationCollection = firestore.collection('locations');

module.exports = {
  usersCollection,
  blacklistedTokensCollection,
  tenantsCollection,
  permissionsCollection,
  locationCollection,
};
