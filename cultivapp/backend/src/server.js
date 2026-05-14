const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const prisma = require('./config/prisma');

async function start() {
  try {
    await prisma.$connect();
    logger.info('Database connection established');
    app.listen(config.port, () => {
      logger.info(`CultivApp API listening on http://localhost:${config.port}${config.apiPrefix}`);
    });
  } catch (err) {
    logger.error('Failed to start server: %s', err.message);
    process.exit(1);
  }
}

start();

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
