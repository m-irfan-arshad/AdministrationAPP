const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const applicationValidation = require('../../validations/application.validation');
const applicationController = require('../../controllers/application.controller');
const { applicationAccessDefinitionValidation } = require('../../validations');
const { applicationAccessDefinitionController } = require('../../controllers');

const router = express.Router();

router
  .route('/')
  .post(auth('superAdmin'), validate(applicationValidation.createApplication), applicationController.createApplication)
  .get(auth('superAdmin'), validate(applicationValidation.getApplications), applicationController.getApplications);

router
  .route('/:applicationId')
  .get(auth('superAdmin'), validate(applicationValidation.getApplication), applicationController.getApplication)
  .patch(auth('superAdmin'), validate(applicationValidation.updateApplication), applicationController.updateApplication)
  .delete(auth('superAdmin'), validate(applicationValidation.deleteApplication), applicationController.deleteApplication);

router
  .route('/:applicationId/application-access-definitions')
  .get(
    auth('superAdmin'),
    validate(applicationAccessDefinitionValidation.getApplicationAccessDefinitions),
    applicationAccessDefinitionController.getApplicationAccessDefinitions
  );

module.exports = router;
/**
 * @swagger
 * tags:
 *   name: Applications
 *   description: Application management and retrieval
 */

/**
 * @swagger
 * /applications:
 *   post:
 *     summary: Create an application
 *     description: Only super admins can create applications.
 *     tags: [Applications]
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
 *               - isActive
 *             properties:
 *               name:
 *                 type: string
 *                 description: Name of the application
 *               isActive:
 *                 type: boolean
 *                 description: Whether the application is active
 *             example:
 *               name: Example Application
 *               isActive: true
 *     responses:
 *       "201":
 *         description: Application successfully created
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Application'
 *       "400":
 *         description: Bad request - Validation error
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *
 *   get:
 *     summary: Get all applications
 *     description: Only super admins can retrieve all applications.
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Filter by application name
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search across name
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, isActive]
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
 *         description: List of applications retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 results:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Application'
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
 * /applications/{applicationId}:
 *   get:
 *     summary: Get an application
 *     description: Only super admins can fetch any application.
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Application ID (MongoDB ObjectId)
 *     responses:
 *       "200":
 *         description: Application retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Application'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *
 *   patch:
 *     summary: Update an application
 *     description: Only super admins can update application details.
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Application ID (MongoDB ObjectId)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *             example:
 *               name: Updated Application Name
 *               isActive: false
 *     responses:
 *       "200":
 *         description: Application updated successfully
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Application'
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
 *     summary: Delete an application
 *     description: Only super admins can delete applications.
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Application ID (MongoDB ObjectId)
 *     responses:
 *       "204":
 *         description: Application deleted successfully (No Content)
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 */

/**
 * @swagger
 * /applications/{applicationId}/application-access-definitions:
 *   get:
 *     summary: Get all Application Access Definitions for a specific application
 *     description: Only super admins can retrieve Application Access Definitions for a given application.
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Application ID (MongoDB ObjectId)
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Filter by application name
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search across name
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, isActive]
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
 *         description: List of Application Access Definitions retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 results:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ApplicationAccessDefinition'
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
