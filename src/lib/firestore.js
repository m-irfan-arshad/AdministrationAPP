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

module.exports = {
  usersCollection,
  blacklistedTokensCollection,
  tenantsCollection,
  applicationsCollection,
  permissionsCollection,
};
