const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const applicationAccessDefinitionValidation = require('../../validations/applicationAccessDefinition.validation');
const applicationAccessDefinitionController = require('../../controllers/applicationAccessDefinition.controller');

const router = express.Router();

router
  .route('/')
  .post(
    auth('superAdmin'),
    validate(applicationAccessDefinitionValidation.createApplicationAccessDefinition),
    applicationAccessDefinitionController.createApplicationAccessDefinition
  );

router
  .route('/:applicationAccessDefinitionId')
  .get(
    auth('superAdmin'),
    validate(applicationAccessDefinitionValidation.getApplicationAccessDefinition),
    applicationAccessDefinitionController.getApplicationAccessDefinition
  )
  .patch(
    auth('superAdmin'),
    validate(applicationAccessDefinitionValidation.updateApplicationAccessDefinition),
    applicationAccessDefinitionController.updateApplicationAccessDefinition
  )
  .delete(
    auth('superAdmin'),
    validate(applicationAccessDefinitionValidation.deleteApplicationAccessDefinition),
    applicationAccessDefinitionController.deleteApplicationAccessDefinition
  );

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: ApplicationAccessDefinitions
 *   description: Manage Application Access Definitions for applications
 */

/**
 * @swagger
 * /application-access-definitions:
 *   post:
 *     summary: Create a new Application Access Definition
 *     description: Only super admins can create Application Access Definitions.
 *     tags: [ApplicationAccessDefinitions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - applicationId
 *               - name
 *               - description
 *               - isActive
 *             properties:
 *               applicationId:
 *                 type: string
 *                 description: ID of the related Application (MongoDB ObjectId / UUID)
 *               name:
 *                 type: string
 *                 description: Unique name for this access definition
 *               description:
 *                 type: string
 *                 description: Brief description of this access definition
 *               isActive:
 *                 type: boolean
 *                 description: Whether this definition is active
 *             example:
 *               applicationId: "f132e22e-d798-427d-8c59-9c2cc7009c18"
 *               name: "AdminAccess"
 *               description: "Full access for administrators"
 *               isActive: true
 *     responses:
 *       "201":
 *         description: Application Access Definition successfully created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApplicationAccessDefinition'
 *       "400":
 *         description: Bad request - Validation error
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "409":
 *         description: Conflict - Access definition already exists
 */
/**
 * @swagger
 * /application-access-definitions/{applicationAccessDefinitionId}:
 *   get:
 *     summary: Get a specific Application Access Definition
 *     description: Only super admins can retrieve a specific Application Access Definition.
 *     tags: [ApplicationAccessDefinitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationAccessDefinitionId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique identifier of the Application Access Definition
 *     responses:
 *       "200":
 *         description: Application Access Definition retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApplicationAccessDefinition'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *
 *   patch:
 *     summary: Update an Application Access Definition
 *     description: Only super admins can update an Application Access Definition.
 *     tags: [ApplicationAccessDefinitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationAccessDefinitionId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique identifier of the Application Access Definition
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               applicationId:
 *                 type: string
 *                 description: ID of the related Application (optional when updating)
 *               name:
 *                 type: string
 *                 description: New name for this access definition (must be unique within the application)
 *               description:
 *                 type: string
 *                 description: Updated description for the access definition
 *               isActive:
 *                 type: boolean
 *                 description: Whether the access definition is active
 *             example:
 *               name: "ManagerAccess"
 *               description: "Updated access description"
 *               isActive: false
 *     responses:
 *       "200":
 *         description: Application Access Definition updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApplicationAccessDefinition'
 *       "400":
 *         description: Bad request - Validation error in request body or parameters
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *       "409":
 *         description: Conflict - An access definition with the same name already exists for this application
 *
 *   delete:
 *     summary: Delete an Application Access Definition
 *     description: Only super admins can delete an Application Access Definition.
 *     tags: [ApplicationAccessDefinitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationAccessDefinitionId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique identifier of the Application Access Definition
 *     responses:
 *       "204":
 *         description: Application Access Definition deleted successfully (No Content)
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 */
