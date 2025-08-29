const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const tenantValidation = require('../../validations/tenant.validation');
const tenantController = require('../../controllers/tenant.controller');

const router = express.Router();

router
  .route('/')
  .post(auth('superAdmin'), validate(tenantValidation.createTenant), tenantController.createTenant)
  .get(auth('superAdmin'), validate(tenantValidation.getTenants), tenantController.getTenants);

router
  .route('/:tenantId')
  .get(auth('superAdmin'), validate(tenantValidation.getTenant), tenantController.getTenant)
  .patch(auth('superAdmin'), validate(tenantValidation.updateTenant), tenantController.updateTenant)
  .delete(auth('superAdmin'), validate(tenantValidation.deleteTenant), tenantController.deleteTenant);

module.exports = router;
/**
 * @swagger
 * tags:
 *   name: Tenants
 *   description: Tenant management and retrieval
 */

/**
 * @swagger
 * /tenants:
 *   post:
 *     summary: Create a tenant
 *     description: Only super admins can create tenants.
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - tenantKey
 *               - isActive
 *             properties:
 *               name:
 *                 type: string
 *                 description: Name of the tenant
 *               tenantKey:
 *                 type: string
 *                 description: Unique tenant identifier
 *               isActive:
 *                 type: boolean
 *                 description: Whether the tenant is active
 *             example:
 *               name: Example Tenant
 *               tenantKey: tenantKey123
 *               isActive: true
 *     responses:
 *       "201":
 *         description: Tenant successfully created
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Tenant'
 *       "400":
 *         description: Bad request - Validation error
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *
 *   get:
 *     summary: Get all tenants
 *     description: Only super admins can retrieve tenants.
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Filter by tenant name
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter by tenant active status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search across name and tenantKey
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, tenantKey, isActive]
 *         description: Field to sort by
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *         description: Sort order (ascending or descending)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *         default: 10
 *         description: Maximum number of results per page
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *     responses:
 *       "200":
 *         description: List of tenants retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 results:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Tenant'
 *                 page:
 *                   type: integer
 *                 limit:
 *                   type: integer
 *                 totalPages:
 *                   type: integer
 *                 totalResults:
 *                   type: integer
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 */

/**
 * @swagger
 * /tenants/{tenantId}:
 *   get:
 *     summary: Get a tenant by ID
 *     description: Only super admins can retrieve tenant details.
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID (MongoDB ObjectId)
 *     responses:
 *       "200":
 *         description: Tenant retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Tenant'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *
 *   patch:
 *     summary: Update a tenant
 *     description: Only super admins can update tenant details.
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID (MongoDB ObjectId)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - tenantKey
 *               - isActive
 *             properties:
 *               name:
 *                 type: string
 *               tenantKey:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *             example:
 *               name: Updated Tenant Name
 *               tenantKey: updatedKey123
 *               isActive: false
 *     responses:
 *       "200":
 *         description: Tenant updated successfully
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Tenant'
 *       "400":
 *         description: Bad request - Validation error
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *
 *   delete:
 *     summary: Delete a tenant
 *     description: Only super admins can delete tenants.
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID (MongoDB ObjectId)
 *     responses:
 *       "204":
 *         description: Tenant deleted successfully (No Content)
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 */
