const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const { locationController } = require('../../controllers');
const { locationValidation } = require('../../validations');

const router = express.Router();

router.route('/').get(auth("superAdmin"), validate(locationValidation.getLocations), locationController.getLocations);

router.route('/:tenantId').post(auth("superAdmin"), validate(locationValidation.createLocation), locationController.createLocation);

router
  .route('/:locationId')
  .get(auth("superAdmin"), validate(locationValidation.getLocation), locationController.getLocation)
  .put(auth("superAdmin"), validate(locationValidation.updateLocation), locationController.updateLocation)
  .delete(auth("superAdmin"), validate(locationValidation.deleteLocation), locationController.deleteLocation);

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: Locations
 *   description: Location management and retrieval
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Location:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: Unique identifier for the location
 *           example: "123e4567-e89b-12d3-a456-426614174000"
 *         tenantId:
 *           type: string
 *           description: ID of the tenant this location belongs to
 *           example: "tenant123"
 *         name:
 *           type: string
 *           description: Name of the location
 *           example: "Downtown Medical Center"
 *         locationType:
 *           type: string
 *           enum: [ASC, Hospital, External Facility]
 *           description: Type of location
 *           example: "Hospital"
 *         address:
 *           type: string
 *           description: Physical address of the location
 *           example: "123 Main Street"
 *         zipCode:
 *           type: string
 *           description: zipCode/Postal code
 *           example: "12345"
 *         state:
 *           type: string
 *           description: State/Province where location is located
 *           example: "NY"
 *         isActive:
 *           type: boolean
 *           description: Whether the location is active
 *           example: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: When the location was created
 *           example: "2023-01-01T00:00:00.000Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: When the location was last updated
 *           example: "2023-01-01T00:00:00.000Z"
 *         createdById:
 *           type: string
 *           description: ID of the user who created the location
 *           example: "user123"
 *         tenant:
 *           $ref: '#/components/schemas/Tenant'
 *           description: Tenant information (included in responses)
 *         createdBy:
 *           $ref: '#/components/schemas/User'
 *           description: User who created the location (included in responses)
 *     Tenant:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: Unique identifier for the tenant
 *         name:
 *           type: string
 *           description: Name of the tenant
 *         tenantKey:
 *           type: string
 *           description: Unique key for the tenant
 *         isActive:
 *           type: boolean
 *           description: Whether the tenant is active
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: Unique identifier for the user
 *         name:
 *           type: string
 *           description: Name of the user
 *         email:
 *           type: string
 *           description: Email of the user
 *     LocationQueryResult:
 *       type: object
 *       properties:
 *         results:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Location'
 *         page:
 *           type: integer
 *           description: Current page number
 *         limit:
 *           type: integer
 *           description: Number of items per page
 *         totalResults:
 *           type: integer
 *           description: Total number of results
 */

/**
 * @swagger
 * /v1/locations:
 *   get:
 *     summary: Get locations with optional filtering and pagination
 *     description: Retrieve locations based on query parameters with pagination support. Requires superAdmin authentication.
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: tenantId
 *         required: false
 *         schema:
 *           type: string
 *         description: ID of the tenant to filter locations by
 *         example: "tenant123"
 *       - in: query
 *         name: locationType
 *         required: false
 *         schema:
 *           type: string
 *           enum: [ASC, Hospital, External Facility]
 *         description: Optional filter by location type
 *         example: "Hospital"
 *       - in: query
 *         name: isActive
 *         required: false
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *         example: true
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         description: Search in location name and address
 *         example: "downtown"
 *       - in: query
 *         name: sortBy
 *         required: false
 *         schema:
 *           type: string
 *         description: Sort field and order (e.g., "name:asc", "createdAt:desc")
 *         example: "name:asc"
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Number of results per page
 *         example: 10
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Page number
 *         example: 1
 *     responses:
 *       200:
 *         description: Locations retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LocationQueryResult'
 *       400:
 *         description: Bad request - validation errors
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code:
 *                   type: integer
 *                   example: 400
 *                 message:
 *                   type: string
 *                   example: "Invalid query parameters"
 *       401:
 *         description: Unauthorized - missing or invalid access token
 *       403:
 *         description: Forbidden - user does not have superAdmin role
 *
 * /v1/locations/{tenantId}:
 *   post:
 *     summary: Create a new location for a specific tenant
 *     description: Create a new location associated with the specified tenant. Requires superAdmin authentication.
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the tenant to create the location for
 *         example: "tenant123"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - locationType
 *               - address
 *               - zipCode
 *               - state
 *             properties:
 *               name:
 *                 type: string
 *                 description: Name of the location
 *                 example: "Downtown Medical Center"
 *               locationType:
 *                 type: string
 *                 enum: [ASC, Hospital, External Facility]
 *                 description: Type of location
 *                 example: "Hospital"
 *               address:
 *                 type: string
 *                 description: Physical address of the location
 *                 example: "123 Main Street"
 *               zipCode:
 *                 type: string
 *                 description: ZIP/Postal code
 *                 example: "12345"
 *               state:
 *                 type: string
 *                 description: State/Province
 *                 example: "NY"
 *               isActive:
 *                 type: boolean
 *                 description: Whether the location is active
 *                 default: true
 *                 example: true
 *     responses:
 *       201:
 *         description: Location created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Location'
 *       400:
 *         description: Bad request - validation errors
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code:
 *                   type: integer
 *                   example: 400
 *                 message:
 *                   type: string
 *                   example: "Validation error"
 *       401:
 *         description: Unauthorized - missing or invalid access token
 *       403:
 *         description: Forbidden - user does not have superAdmin role
 *       404:
 *         description: Tenant not found
 *       409:
 *         description: Conflict - location with this name already exists for this tenant
 *
 * /v1/locations/{locationId}:
 *   get:
 *     summary: Get a specific location by ID
 *     description: Retrieve a single location by its unique identifier. Requires superAdmin authentication.
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: locationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique identifier of the location
 *         example: "123e4567-e89b-12d3-a456-426614174000"
 *     responses:
 *       200:
 *         description: Location retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Location'
 *       400:
 *         description: Bad request - invalid location ID
 *       401:
 *         description: Unauthorized - missing or invalid access token
 *       403:
 *         description: Forbidden - user does not have superAdmin role
 *       404:
 *         description: Location not found
 *
 *   put:
 *     summary: Update a specific location
 *     description: Update an existing location by its unique identifier. Requires superAdmin authentication.
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: locationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique identifier of the location to update
 *         example: "123e4567-e89b-12d3-a456-426614174000"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               name:
 *                 type: string
 *                 description: Name of the location
 *                 example: "Updated Medical Center"
 *               locationType:
 *                 type: string
 *                 enum: [ASC, Hospital, External Facility]
 *                 description: Type of location
 *                 example: "ASC"
 *               address:
 *                 type: string
 *                 description: Physical address of the location
 *                 example: "456 Oak Avenue"
 *               zipCode:
 *                 type: string
 *                 description: ZIP/Postal code
 *                 example: "54321"
 *               state:
 *                 type: string
 *                 description: State/Province
 *                 example: "CA"
 *               isActive:
 *                 type: boolean
 *                 description: Whether the location is active
 *                 example: false
 *     responses:
 *       200:
 *         description: Location updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Location'
 *       400:
 *         description: Bad request - validation errors or no update data provided
 *       401:
 *         description: Unauthorized - missing or invalid access token
 *       403:
 *         description: Forbidden - user does not have superAdmin role
 *       404:
 *         description: Location not found
 *       409:
 *         description: Conflict - location with this name already exists for this tenant
 *
 *   delete:
 *     summary: Delete a specific location
 *     description: Permanently delete a location by its unique identifier. Requires superAdmin authentication.
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: locationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique identifier of the location to delete
 *         example: "123e4567-e89b-12d3-a456-426614174000"
 *     responses:
 *       204:
 *         description: Location deleted successfully
 *       400:
 *         description: Bad request - invalid location ID
 *       401:
 *         description: Unauthorized - missing or invalid access token
 *       403:
 *         description: Forbidden - user does not have superAdmin role
 *       404:
 *         description: Location not found
 */
