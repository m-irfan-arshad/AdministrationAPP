const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const userValidation = require('../../validations/user.validation');
const userController = require('../../controllers/user.controller');

const router = express.Router();

router
  .route('/')
  .post(auth('superAdmin'), validate(userValidation.createUser), userController.createUser)
  .get(auth('superAdmin'), validate(userValidation.getUsers), userController.getUsers);

router
  .route('/:userId')
  .get(auth('superAdmin'), validate(userValidation.getUser), userController.getUser)
  .patch(auth('superAdmin'), validate(userValidation.updateUser), userController.updateUser)
  .delete(auth('superAdmin'), validate(userValidation.deleteUser), userController.deleteUser);

router
  .route('/:userId/setPassword')
  .patch(auth('superAdmin'), validate(userValidation.setPassword), userController.setPassword);

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management and retrieval
 */

/**
 * @swagger
 * /users:
 *   post:
 *     summary: Create a user
 *     description: Only admins can create users.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - email
 *               - role
 *               - isActive
 *             properties:
 *               firstName:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 150
 *               middleName:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 150
 *               lastName:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 150
 *               email:
 *                 type: string
 *                 format: email
 *                 maxLength: 150
 *                 description: must be unique
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *               isActive:
 *                 type: boolean
 *               tenants:
 *                 type: array
 *                 items:
 *                   type: string
 *                   description: ObjectId reference
 *               locations:
 *                 type: array
 *                 items:
 *                   type: string
 *                   description: ObjectId reference
 *               roles:
 *                 type: array
 *                 items:
 *                   type: string
 *                   description: ObjectId reference
 *               applicationAccessDefinitions:
 *                 type: array
 *                 items:
 *                   type: string
 *                   description: ObjectId reference
 *             example:
 *               firstName: John
 *               middleName: Doe
 *               lastName: Smith
 *               email: john.doe@example.com
 *               role: user
 *               isActive: true
 *               tenants: ["f132e22e-d798-427d-8c59-9c2cc7009c18"]
 *               locations: []
 *               roles: []
 *               applicationAccessDefinitions: []
 *     responses:
 *       "201":
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/User'
 *       "400":
 *         $ref: '#/components/responses/DuplicateEmail'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *
 *   get:
 *     summary: Get all users
 *     description: Only admins can retrieve users.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Filter by user name (matches first, middle, or last name)
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *         description: User role
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term (applies to name or email)
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, email, role, isActive]
 *         description: Field to sort by
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *         description: Sort order
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *         default: 10
 *         description: Max number of users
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
 *                     $ref: '#/components/schemas/User'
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
 * /users/{userId}:
 *   patch:
 *     summary: Update a user
 *     description: Only admins can update other users. Must include at least one field.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               middleName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *               isActive:
 *                 type: boolean
 *               tenants:
 *                 type: array
 *                 items:
 *                   type: string
 *               locations:
 *                 type: array
 *                 items:
 *                   type: string
 *               roles:
 *                 type: array
 *                 items:
 *                   type: string
 *               applicationAccessDefinitions:
 *                 type: array
 *                 items:
 *                   type: string
 *             description: At least one field must be provided
 *             example:
 *               firstName: Jane
 *               lastName: Doe
 *               isActive: false
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/User'
 *       "400":
 *         $ref: '#/components/responses/DuplicateEmail'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 */
