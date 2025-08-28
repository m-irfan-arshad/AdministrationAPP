const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const locationValidation = require('../../validations/location.validation');
const locationController = require('../../controllers/location.controller');
const { get } = require('./auth.route');

const router = express.Router();
router
    .route('/location/:tenant_id')
    .post(auth('superAdmin'), validate(locationValidation.createLocation), locationController.createLocation)
    .get(auth('superAdmin'), validate(locationValidation.getLocation), locationController.getLocationsByFilter);

router
    .route('/locations/:locationId')
    .get(auth('superAdmin'), validate(locationValidation.getLocation), locationController.getLocationById)
    .put(auth('superAdmin'), validate(locationValidation.updateLocation), locationController.updateLocation)
    .delete(auth('superAdmin'), validate(locationValidation.deleteLocation), locationController.deleteLocation);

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
 *         locationId:
 *           type: string
 *         tenant_id:
 *           type: string
 *         name:
 *           type: string
 *         locationType:
 *           type: string
 *         address:
 *           type: string
 *         zip:
 *           type: string
 *         State:
 *           type: string
 *         active:
 *           type: boolean
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *         updatedBy:
 *           type: string
 *     LocationType:
 *       type: object
 *       properties:
 *         locationTypeId:
 *           type: string
 *         description:
 *           type: string
 *           enum: [ASC, Hospital, External Facility]
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *         updatedBy:
 *           type: string
 */
/**
 * @swagger
 * /location/{tenantId}:
 *   post:
 *     summary: Create a new location for a tenant
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the tenant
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
 *               - zip
 *               - state
 *             properties:
 *               name:
 *                 type: string
 *               locationType:
 *                 type: string
 *                 enum: [ASC, Hospital, External Facility]
 *               address:
 *                 type: string
 *               zip:
 *                 type: string
 *               state:
 *                 type: string
 *               active:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       "201":
 *         description: Location created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Location'
 *       "400":
 *         $ref: '#/components/responses/Error'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *  
 * /locations/{locationId}:
 *   get:
 *     summary: Get a location by ID
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: locationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Location found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Location'
 *   put:
 *     summary: Update a location
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: locationId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Location'
 *     responses:
 *       200:
 *         description: Location updated successfully
 *   delete:
 *     summary: Delete a location
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: locationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Location deleted successfully
 */