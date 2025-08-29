const express = require('express');
const authRoute = require('./auth.route');
const userRoute = require('./user.route');
const docsRoute = require('./docs.route');
// const tenantRoute = require('./tenant.route');
// const permissionRoute = require('./permission.route');
// const applicationRoute = require('./application.route');
// const applicationAccessDefinitionRoute = require('./applicationAccessDefinition.route');
// const roleRoute = require('./role.route');
// const locationRoute = require('./location.route');
const config = require('../../config/config');

const router = express.Router();

const defaultRoutes = [
  {
    path: '/auth',
    route: authRoute,
  },
  {
    path: '/users',
    route: userRoute,
  },
  // {
  //   path: '/tenants',
  //   route: tenantRoute,
  // },
  // {
  //   path: '/permissions',
  //   route: permissionRoute,
  // },
  // {
  //   path: '/locations',
  //   route: locationRoute,
  // },
  // {
  //   path: '/applications',
  //   route: applicationRoute,
  // },
  // {
  //   path: '/application-access-definitions',
  //   route: applicationAccessDefinitionRoute,
  // },
  // {
  //   path: '/roles',
  //   route: roleRoute,
  // },
];

const devRoutes = [
  // routes available only in development mode
  {
    path: '/docs',
    route: docsRoute,
  },
];

defaultRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

/* istanbul ignore next */
if (config.env === 'development') {
  devRoutes.forEach((route) => {
    router.use(route.path, route.route);
  });
}

module.exports = router;
