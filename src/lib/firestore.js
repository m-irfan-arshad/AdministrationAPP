const { Firestore } = require('@google-cloud/firestore');

const firestore = new Firestore({
  projectId: 'mt-hp-s-dev-b7e1',
  databaseId: 'administration', // defaults to '(default)'
});
const usersCollection = firestore.collection('users');
const blacklistedTokensCollection = firestore.collection('blacklistedTokens');
const tenantsCollection = firestore.collection('tenants');
const permissionsCollection = firestore.collection('permissions');
const applicationsCollection = firestore.collection('applications');
const applicationAccessDefinitionsCollection = firestore.collection('applicationAccessDefinitions');
const roleCollection = firestore.collection('role');
const locationCollection = firestore.collection('locations');

module.exports = {
  usersCollection,
  blacklistedTokensCollection,
  tenantsCollection,
  applicationsCollection,
  permissionsCollection,
  locationCollection,
  applicationAccessDefinitionsCollection,
  roleCollection,
};
