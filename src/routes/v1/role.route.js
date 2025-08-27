const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const roleValidation = require('../../validations/role.validation');
const roleController = require('../../controllers/role.controller');

const router = express.Router();

router
  .route('/')
  .post(auth('superAdmin'), validate(roleValidation.createRole), roleController.createRole)
  .get(auth('superAdmin'), validate(roleValidation.getRoles), roleController.getRoles);

router
  .route('/:roleId')
  .get(auth('superAdmin'), validate(roleValidation.getRole), roleController.getRole)
  .patch(auth('superAdmin'), validate(roleValidation.updateRole), roleController.updateRole)
  .delete(auth('superAdmin'), validate(roleValidation.deleteRole), roleController.deleteRole);

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: Roles
 *   description: Role management and retrieval
 */

/**
 * @swagger
 * /roles:
 *   post:
 *     summary: Create a role
 *     description: Only super admins can create roles.
 *     tags: [Roles]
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
 *               - roleType
 *               - defaultApplicationAccessDefinition
 *             properties:
 *               name:
 *                 type: string
 *                 description: Role name (alphanumeric, spaces, underscores, hyphens allowed)
 *               roleType:
 *                 type: string
 *                 enum: [internal, external]
 *                 description: Type of role
 *               defaultApplicationAccessDefinition:
 *                 type: array
 *                 items:
 *                   type: string
 *                   description: Application IDs the role has access to
 *             example:
 *               name: Example Role
 *               roleType: internal
 *               defaultApplicationAccessDefinition: ["f132e22e-d798-427d-8c59-9c2cc7009c18"]
 *     responses:
 *       "201":
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Role'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *
 *   get:
 *     summary: Get all roles
 *     description: Only super admins can retrieve all roles.
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Filter by role name
 *       - in: query
 *         name: roleType
 *         schema:
 *           type: string
 *           enum: [internal, external]
 *         description: Filter by role type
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
 *           default: 10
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
 *                     $ref: '#/components/schemas/Role'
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
 * /roles/{roleId}:
 *   get:
 *     summary: Get a role
 *     description: Only super admins can fetch any role.
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         schema:
 *           type: string
 *         description: Role ID
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Role'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *
 *   patch:
 *     summary: Update a role
 *     description: Only super admins can update role details.
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         schema:
 *           type: string
 *         description: Role ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               roleType:
 *                 type: string
 *                 enum: [internal, external]
 *               defaultApplicationAccessDefinition:
 *                 type: array
 *                 items:
 *                   type: string
 *             example:
 *               name: Updated Role Name
 *               roleType: external
 *               defaultApplicationAccessDefinition: ["f132e22e-d798-427d-8c59-9c2cc7009c18"]
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Role'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *
 *   delete:
 *     summary: Delete a role
 *     description: Only super admins can delete roles.
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         schema:
 *           type: string
 *         description: Role ID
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
