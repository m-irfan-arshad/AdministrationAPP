const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const permissionValidation = require('../../validations/permission.validation');
const permissionController = require('../../controllers/permission.controller');

const router = express.Router();

router
  .route('/')
  .post(auth('managePermissions'), validate(permissionValidation.createPermission), permissionController.createPermission)
  .get(auth('getPermissions'), validate(permissionValidation.getPermissions), permissionController.getPermissions);

router
  .route('/:permissionId')
  .get(auth('getPermissions'), validate(permissionValidation.getPermission), permissionController.getPermission)
  .patch(auth('managePermissions'), validate(permissionValidation.updatePermission), permissionController.updatePermission)
  .delete(auth('managePermissions'), validate(permissionValidation.deletePermission), permissionController.deletePermission);

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: Permissions
 *   description: Object-level permissions management and retrieval
 */

/**
 * @swagger
 * /permissions:
 *   post:
 *     summary: Create a permission
 *     description: Only users with `managePermissions` can create a new permission for a resource.
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - resourceType
 *               - resourceId
 *               - userId
 *               - role
 *               - createdBy
 *             properties:
 *               resourceType:
 *                 type: string
 *                 description: Type of resource (e.g., project, document)
 *               resourceId:
 *                 type: string
 *                 description: ID of the resource
 *               userId:
 *                 type: string
 *                 description: User receiving the permission
 *               role:
 *                 type: string
 *                 enum: [read, write, delete]
 *               createdBy:
 *                 type: string
 *                 description: ID of the user creating the permission
 *             example:
 *               resourceType: project
 *               resourceId: 64f9eab1c0c19b001f76a89d
 *               userId: 64f9eab1c0c19b001f76a812
 *               role: read
 *               createdBy: 64f9eab1c0c19b001f76a877
 *     responses:
 *       "201":
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Permission'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *
 *   get:
 *     summary: Get all permissions
 *     description: Only users with `getPermissions` can retrieve permissions.
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: resourceType
 *         schema:
 *           type: string
 *         description: Filter by resource type
 *       - in: query
 *         name: resourceId
 *         schema:
 *           type: string
 *         description: Filter by resource ID
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Filter by user ID
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [read, write, delete]
 *         description: Filter by role
 *       - in: query
 *         name: createdBy
 *         schema:
 *           type: string
 *         description: Filter by creator ID
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *         description: Sort by field:desc/asc (e.g., createdAt:asc)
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
 *         description: List of permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 results:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Permission'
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
 *                   example: 5
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 */

/**
 * @swagger
 * /permissions/{permissionId}:
 *   get:
 *     summary: Get a specific permission
 *     description: Retrieve a permission by ID.
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: permissionId
 *         required: true
 *         schema:
 *           type: string
 *         description: Permission ID
 *     responses:
 *       "200":
 *         description: Permission details
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Permission'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *
 *   patch:
 *     summary: Update a permission
 *     description: Only users with `managePermissions` can update a permission.
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: permissionId
 *         required: true
 *         schema:
 *           type: string
 *         description: Permission ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - resourceType
 *               - resourceId
 *               - userId
 *               - role
 *               - createdBy
 *             properties:
 *               resourceType:
 *                 type: string
 *                 description: Type of resource (e.g., project, document)
 *               resourceId:
 *                 type: string
 *                 description: ID of the resource
 *               userId:
 *                 type: string
 *                 description: User receiving the permission
 *               role:
 *                 type: string
 *                 enum: [read, write, delete]
 *               createdBy:
 *                 type: string
 *                 description: ID of the user creating the permission
 *             example:
 *               resourceType: project
 *               resourceId: 64f9eab1c0c19b001f76a89d
 *               userId: 64f9eab1c0c19b001f76a812
 *               role: read
 *               createdBy: 64f9eab1c0c19b001f76a877
 *     responses:
 *       "200":
 *         description: Updated permission
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Permission'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *
 *   delete:
 *     summary: Delete a permission
 *     description: Only users with `managePermissions` can delete a permission.
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: permissionId
 *         required: true
 *         schema:
 *           type: string
 *         description: Permission ID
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

/**
 * @swagger
 * components:
 *   schemas:
 *     Permission:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         resourceType:
 *           type: string
 *         resourceId:
 *           type: string
 *         userId:
 *           type: string
 *         role:
 *           type: string
 *           enum: [read, write, delete]
 *         createdBy:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
