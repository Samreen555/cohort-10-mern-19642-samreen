const app = require('./app');
const logger = require('./utils/logger');
const { port } = require('./config/env');

const server = app.listen(port, () => logger.info(`Server listening on port ${port}`));

process.on('unhandledRejection', (reason) => logger.error({ reason }, 'unhandled rejection'));
process.on('uncaughtException', (err) => {
  logger.fatal({ err }, 'uncaught exception');
  server.close(() => process.exit(1));
});
