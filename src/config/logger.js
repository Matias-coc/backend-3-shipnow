import path from 'node:path';
import winston from 'winston';
import { config } from './env.config.js';

const customLevels = {
  levels: {
    fatal: 0,
    error: 1,
    warning: 2,
    info: 3,
    http: 4,
    debug: 5,
  },
};

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const extra = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return `${timestamp} [${level.toUpperCase()}]: ${message}${extra}`;
  }),
);

const fileOptions = {
  maxsize: 5 * 1024 * 1024,
  maxFiles: 5,
  tailable: true,
};

export const buildTransports = ({ nodeEnv = config.nodeEnv, logDir = 'logs' } = {}) => {
  if (nodeEnv === 'test') return [];

  const transports = [
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      ...fileOptions,
    }),
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      ...fileOptions,
    }),
  ];

  if (nodeEnv === 'development') {
    transports.unshift(new winston.transports.Console());
  }

  return transports;
};

const logger = winston.createLogger({
  levels: customLevels.levels,
  level: config.logLevel,
  format: logFormat,
  silent: config.nodeEnv === 'test',
  transports: buildTransports(),
});

export default logger;
