const { v4: uuidv4 } = require('uuid');
const faker = require('faker');
const { prisma } = require('../../src/client');

const locationOne = {
  id: uuidv4(),
  tenantId: 'tenant123',
  name: 'Downtown Medical Center',
  locationType: 'Hospital',
  address: '123 Main Street',
  zip: '12345',
  state: 'NY',
  isActive: true,
  createdById: 'admin_user',
};

const locationTwo = {
  id: uuidv4(),
  tenantId: 'tenant456',
  name: 'Uptown ASC',
  locationType: 'ASC',
  address: '456 Oak Avenue',
  zip: '54321',
  state: 'CA',
  isActive: true,
  createdById: 'admin_user',
};

const locationThree = {
  id: uuidv4(),
  tenantId: 'tenant123',
  name: 'External Facility',
  locationType: 'External Facility',
  address: '789 Commerce Blvd',
  zip: '67890',
  state: 'TX',
  isActive: false,
  createdById: 'admin_user',
};

const insertLocations = async (locations) => {
  // Create locations using Prisma
  const createdLocations = [];
  for (const location of locations) {
    const created = await prisma.location.create({
      data: location,
    });
    createdLocations.push(created);
  }
  return createdLocations;
};

const cleanLocations = async () => {
  // Clean up test data
  await prisma.location.deleteMany({});
};

module.exports = {
  locationOne,
  locationTwo,
  locationThree,
  insertLocations,
  cleanLocations,
};
