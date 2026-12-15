const { PrismaClient } = require('@prisma/client');
const { logger } = require('./logger');

// Singleton pattern untuk Prisma Client
let prisma;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient();
} else {
  // Avoid instantiating PrismaClient in production during hot reloads
  if (!global.prisma) {
    global.prisma = new PrismaClient();
  }
  prisma = global.prisma;
}

// Logging middleware
prisma.$use(async (params, next) => {
  const before = Date.now();
  const result = await next(params);
  const after = Date.now();

  logger.debug(`Query ${params.model}.${params.action} took ${after - before}ms`);

  return result;
});

// Connection handlers
prisma.$connect()
  .then(() => {
    logger.info('Prisma connected to database successfully');
  })
  .catch((error) => {
    logger.error(`Prisma connection failed: ${error.message}`);
    process.exit(1);
  });

// Handle disconnection gracefully
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  logger.info('Prisma disconnected on SIGTERM');
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  logger.info('Prisma disconnected on SIGINT');
});

module.exports = prisma;
