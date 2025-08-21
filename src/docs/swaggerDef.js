const { version } = require('../../package.json');
const config = require('../config/config');

const swaggerDef = {
  openapi: '3.0.0',
  info: {
    title: 'Internal User Management & Access Control Application',
    description: 'Test email: admin@test.com, Pass: Admin@1234',
    version,
    license: {
      name: 'MIT',
      url: '#',
    },
  },
  servers: [
    {
      url: `http://localhost:${config.port}/v1`,
    },
  ],
};

module.exports = swaggerDef;
