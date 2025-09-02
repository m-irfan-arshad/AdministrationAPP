const request = require('supertest');
const faker = require('faker');
const httpStatus = require('http-status');
const app = require('../../src/app');
const setupTestDB = require('../utils/setupTestDB');
const { locationOne, locationTwo, locationThree, insertLocations, cleanLocations } = require('../fixtures/location.fixture');
const { tenantOne, tenantTwo, insertTenants } = require('../fixtures/tenant.fixture');
const { adminAccessToken } = require('../fixtures/token.fixture');

setupTestDB();

describe('Location routes', () => {
  beforeEach(async () => {
    // Insert test tenants first
    await insertTenants([tenantOne, tenantTwo]);
  });

  afterEach(async () => {
    // Clean up after each test
    await cleanLocations();
  });

  describe('POST /v1/locations/:tenant_id', () => {
    let newLocation;

    beforeEach(() => {
      newLocation = {
        name: faker.company.companyName(),
        locationType: 'Hospital',
        address: faker.address.streetAddress(),
        zip: faker.address.zipCode(),
        state: faker.address.state(),
        active: true,
        updatedBy: 'admin_user',
      };
    });

    test('should return 201 and successfully create new location if data is ok', async () => {
      const res = await request(app)
        .post('/v1/locations/tenant123')
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .send(newLocation)
        .expect(httpStatus.CREATED);

      expect(res.body).toEqual({
        id: expect.anything(),
        tenantId: 'tenant123',
        name: newLocation.name,
        locationType: newLocation.locationType,
        address: newLocation.address,
        zip: newLocation.zip,
        state: newLocation.state,
        isActive: newLocation.active,
        createdAt: expect.anything(),
        updatedAt: expect.anything(),
        createdById: newLocation.updatedBy,
      });
    });

    test('should return 401 error if access token is missing', async () => {
      await request(app).post('/v1/locations/tenant123').send(newLocation).expect(httpStatus.UNAUTHORIZED);
    });

    test('should return 400 error if required fields are missing', async () => {
      const invalidLocation = {
        name: 'Test Location',
        // Missing required fields: locationType, address, zip, state
      };

      await request(app)
        .post('/v1/locations/tenant123')
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .send(invalidLocation)
        .expect(httpStatus.BAD_REQUEST);
    });

    test('should return 400 error if locationType is invalid', async () => {
      const invalidLocation = {
        ...newLocation,
        locationType: 'InvalidType',
      };

      await request(app)
        .post('/v1/locations/tenant123')
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .send(invalidLocation)
        .expect(httpStatus.BAD_REQUEST);
    });

    test('should return 400 error if tenant_id is missing in URL', async () => {
      await request(app)
        .post('/v1/locations/')
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .send(newLocation)
        .expect(httpStatus.NOT_FOUND);
    });

    test('should return 404 error if tenant does not exist', async () => {
      await request(app)
        .post('/v1/locations/nonexistent-tenant')
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .send(newLocation)
        .expect(httpStatus.NOT_FOUND);
    });
  });

  describe('GET /v1/locations (with query parameters)', () => {
    beforeEach(async () => {
      await insertLocations([locationOne, locationTwo, locationThree]);
    });

    test('should return 200 and get locations by tenant_id', async () => {
      const res = await request(app)
        .get('/v1/locations?tenant_id=tenant123')
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .expect(httpStatus.OK);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
      res.body.forEach((location) => {
        expect(location.tenantId).toBe('tenant123');
      });
    });

    test('should return 200 and get locations by tenant_id and locationType', async () => {
      const res = await request(app)
        .get('/v1/locations?tenant_id=tenant123&locationType=Hospital')
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .expect(httpStatus.OK);

      expect(Array.isArray(res.body)).toBe(true);
      res.body.forEach((location) => {
        expect(location.tenantId).toBe('tenant123');
        expect(location.locationType).toBe('Hospital');
      });
    });

    test('should return 400 error if tenant_id is missing', async () => {
      await request(app)
        .get('/v1/locations')
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .expect(httpStatus.BAD_REQUEST);
    });

    test('should return 401 error if access token is missing', async () => {
      await request(app).get('/v1/locations?tenant_id=tenant123').expect(httpStatus.UNAUTHORIZED);
    });

    test('should return empty array if no locations found for tenant', async () => {
      const res = await request(app)
        .get('/v1/locations?tenant_id=nonexistent')
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .expect(httpStatus.OK);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(0);
    });
  });

  describe('GET /v1/locations/:locationId', () => {
    let existingLocation;

    beforeEach(async () => {
      await insertLocations([locationOne]);
      existingLocation = locationOne;
    });

    test('should return 200 and get location by ID', async () => {
      const res = await request(app)
        .get(`/v1/locations/${existingLocation.id}`)
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .expect(httpStatus.OK);

      expect(res.body).toEqual({
        id: existingLocation.id,
        tenantId: existingLocation.tenantId,
        name: existingLocation.name,
        locationType: existingLocation.locationType,
        address: existingLocation.address,
        zip: existingLocation.zip,
        state: existingLocation.state,
        isActive: existingLocation.isActive,
        createdAt: expect.anything(),
        updatedAt: expect.anything(),
        createdById: existingLocation.createdById,
        tenant: expect.anything(),
        createdBy: expect.anything(),
      });
    });

    test('should return 404 error if location not found', async () => {
      const nonExistentId = 'non-existent-id';
      await request(app)
        .get(`/v1/locations/${nonExistentId}`)
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .expect(httpStatus.NOT_FOUND);
    });

    test('should return 401 error if access token is missing', async () => {
      await request(app).get(`/v1/locations/${existingLocation.id}`).expect(httpStatus.UNAUTHORIZED);
    });
  });

  describe('PUT /v1/locations/:locationId', () => {
    let existingLocation;
    let updateData;

    beforeEach(async () => {
      await insertLocations([locationOne]);
      existingLocation = locationOne;
      updateData = {
        name: 'Updated Location Name',
        address: 'Updated Address',
        active: false,
        updatedBy: 'admin_user',
      };
    });

    test('should return 200 and successfully update location', async () => {
      const res = await request(app)
        .put(`/v1/locations/${existingLocation.id}`)
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .send(updateData)
        .expect(httpStatus.OK);

      expect(res.body).toEqual({
        id: existingLocation.id,
        name: updateData.name,
        address: updateData.address,
        isActive: updateData.active,
      });
    });

    test('should return 404 error if location not found', async () => {
      const nonExistentId = 'non-existent-id';
      await request(app)
        .put(`/v1/locations/${nonExistentId}`)
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .send(updateData)
        .expect(httpStatus.NOT_FOUND);
    });

    test('should return 401 error if access token is missing', async () => {
      await request(app).put(`/v1/locations/${existingLocation.id}`).send(updateData).expect(httpStatus.UNAUTHORIZED);
    });

    test('should return 400 error if no update data provided', async () => {
      await request(app)
        .put(`/v1/locations/${existingLocation.id}`)
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .send({})
        .expect(httpStatus.BAD_REQUEST);
    });
  });

  describe('DELETE /v1/locations/:locationId', () => {
    let existingLocation;

    beforeEach(async () => {
      await insertLocations([locationOne]);
      existingLocation = locationOne;
    });

    test('should return 204 and successfully delete location', async () => {
      await request(app)
        .delete(`/v1/locations/${existingLocation.id}`)
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .expect(httpStatus.NO_CONTENT);
    });

    test('should return 404 error if location not found', async () => {
      const nonExistentId = 'non-existent-id';
      await request(app)
        .delete(`/v1/locations/${nonExistentId}`)
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .expect(httpStatus.NOT_FOUND);
    });

    test('should return 401 error if access token is missing', async () => {
      await request(app).delete(`/v1/locations/${existingLocation.id}`).expect(httpStatus.UNAUTHORIZED);
    });
  });

  describe('GET /v1/locations (get all locations)', () => {
    beforeEach(async () => {
      await insertLocations([locationOne, locationTwo, locationThree]);
    });

    test('should return 200 and get all locations', async () => {
      const res = await request(app)
        .get('/v1/locations')
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .expect(httpStatus.OK);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });

    test('should return 401 error if access token is missing', async () => {
      await request(app).get('/v1/locations').expect(httpStatus.UNAUTHORIZED);
    });
  });
});
