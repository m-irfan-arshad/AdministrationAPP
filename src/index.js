const app = require('./app');
const config = require('./config/config');
const logger = require('./config/logger');
const { prisma } = require('./client');
const admin = require('firebase-admin');

let server;

prisma.$connect().then(() => {
  logger.info('Connected to SQL Database');
  server = app.listen(config.port, () => {
    logger.info(`Listening to port ${config.port}`);
  });
});

// Initialize firebase admin using service account
if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
  const svc = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  admin.initializeApp({ credential: admin.credential.cert(svc) });
} else {
  admin.initializeApp();
}

const exitHandler = async () => {
  try {
    if (server) {
      server.close(async () => {
        logger.info('Server closed');
        await prisma.$disconnect();
        process.exit(1);
      });
    } else {
      await prisma.$disconnect();
      process.exit(1);
    }
  } catch (err) {
    logger.error('Error during shutdown', err);
    process.exit(1);
  }
};

const unexpectedErrorHandler = (error) => {
  logger.error(error);
  exitHandler();
};

process.on('uncaughtException', unexpectedErrorHandler);
process.on('unhandledRejection', unexpectedErrorHandler);

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received');
  if (server) {
    server.close(async () => {
      logger.info('Server closed due to SIGTERM');
      await prisma.$disconnect();
    });
  } else {
    await prisma.$disconnect();
  }
});
