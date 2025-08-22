const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const tenantValidation = require('../../validations/tenant.validation');
const tenantController = require('../../controllers/tenant.controller');

const router = express.Router();

router
  .route('/')
  .post(auth('manageTenants'), validate(tenantValidation.createTenant), tenantController.createTenant)
  .get(auth('getTenants'), validate(tenantValidation.getTenants), tenantController.getTenants);

router
  .route('/:tenantId')
  .get(auth('getTenants'), validate(tenantValidation.getTenant), tenantController.getTenant)
  .patch(auth('manageTenants'), validate(tenantValidation.updateTenant), tenantController.updateTenant)
  .delete(auth('manageTenants'), validate(tenantValidation.deleteTenant), tenantController.deleteTenant);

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
 *     description: Only admins can create tenants.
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
 *               - tenantUUID
 *               - name
 *               - tenantKey
 *               - active
 *               - status
 *               - updateByUserId
 *             properties:
 *               tenantUUID:
 *                 type: string
 *                 format: uuid
 *               name:
 *                 type: string
 *               tenantKey:
 *                 type: string
 *               active:
 *                 type: boolean
 *               status:
 *                 type: string
 *               updateByUserId:
 *                 type: string
 *             example:
 *               tenantUUID: 123e4567-e89b-12d3-a456-426614174000
 *               name: Example Tenant
 *               tenantKey: tenantKey123
 *               active: true
 *               status: active
 *               updateByUserId: Gz6TkBL4Rqx9oB7Sn276
 *     responses:
 *       "201":
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Tenant'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *
 *   get:
 *     summary: Get all tenants
 *     description: Only admins can retrieve all tenants.
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Tenant name
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         description: Tenant status
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *         description: Sort by field:desc/asc (e.g., name:asc)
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
 *         description: OK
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
 *                   example: 1
 *                 limit:
 *                   type: integer
 *                   example: 10
 *                 totalPages:
 *                   type: integer
 *                   example: 1
 *                 totalResults:
 *                   type: integer
 *                   example: 1
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 */

/**
 * @swagger
 * /tenants/{tenantId}:
 *   get:
 *     summary: Get a tenant
 *     description: Only admins can fetch any tenant. Regular users can only fetch their own tenant.
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID
 *     responses:
 *       "200":
 *         description: OK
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
 *     description: Only admins can update tenant details.
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               tenantKey:
 *                 type: string
 *               active:
 *                 type: boolean
 *               status:
 *                 type: string
 *             example:
 *               name: Updated Tenant Name
 *               tenantKey: updatedKey123
 *               active: false
 *               status: inactive
 *     responses:
 *       "200":
 *         description: OK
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
 *   delete:
 *     summary: Delete a tenant
 *     description: Only admins can delete tenants.
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tenantId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tenant ID
 *     responses:
 *       "204":
 *         description: No content
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 */
