const { PrismaClient } = require('./generated/prisma/client');

const prisma = new PrismaClient();

exports.prisma = prisma;
