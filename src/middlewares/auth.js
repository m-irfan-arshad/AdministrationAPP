// const passport = require('passport');
const admin = require('firebase-admin');
const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError');
const { roleRights } = require('../config/roles');
const { getUserByFirebaseUid } = require('../services/user.service.js');

// Ensure an app exists even if this file loads before index.js (harmless if already initialized)
if (!admin.apps.length) {
  admin.initializeApp();
}

const auth =
  (...requiredRights) =>
  async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader?.startsWith('Bearer ')) {
        throw new ApiError(httpStatus.UNAUTHORIZED, 'Please authenticate');
      }

      const token = authHeader.split(' ')[1];
      const decodedToken = await admin.auth().verifyIdToken(token);

      const user = await getUserByFirebaseUid(decodedToken.uid, true);
      if (!user) {
        throw new ApiError(httpStatus.UNAUTHORIZED, 'User not found');
      }

      req.user = user; // we can attach required params here...

      if (requiredRights.length) {
        const userRights = user.roles.flatMap((role) => role.permissions || []);
        const hasRights = requiredRights.every((right) => userRights.includes(right));
        if (!hasRights) {
          throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden');
        }
      }

      next();
    } catch (err) {
      next(err instanceof ApiError ? err : new ApiError(httpStatus.UNAUTHORIZED, 'Unauthorized'));
    }
  };

module.exports = auth;
