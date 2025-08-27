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
 *               - description
 *               - active
 *             properties:
 *               applicationId:
 *                 type: string
 *                 description: Application ID (ObjectId)
 *               description:
 *                 type: string
 *                 description: Description of the access definition
 *               active:
 *                 type: boolean
 *                 description: Active status of the access definition
 *             example:
 *               applicationId: "f132e22e-d798-427d-8c59-9c2cc7009c18"
 *               description: "Example access definition"
 *               active: true
 *     responses:
 *       "201":
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApplicationAccessDefinition'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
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
 *         description: Application Access Definition ID
 *     responses:
 *       "200":
 *         description: OK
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
 *         description: Application Access Definition ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               applicationId:
 *                 type: string
 *               description:
 *                 type: string
 *               active:
 *                 type: boolean
 *             example:
 *               description: "Updated description"
 *               active: false
 *     responses:
 *       "200":
 *         description: OK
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
 *         description: Application Access Definition ID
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
