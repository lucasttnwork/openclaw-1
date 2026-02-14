/**
 * Logger Utility
 * Simple console logger with levels - can be upgraded to winston/pino later
 */

const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

const currentLevel = process.env.LOG_LEVEL ? LOG_LEVELS[process.env.LOG_LEVEL] : LOG_LEVELS.info;

function shouldLog(level) {
  return LOG_LEVELS[level] <= currentLevel;
}

export const logger = {
  error: (message, meta = {}) => {
    if (shouldLog('error')) {
      console.error(`[ERROR] ${message}`, meta);
    }
  },
  warn: (message, meta = {}) => {
    if (shouldLog('warn')) {
      console.warn(`[WARN] ${message}`, meta);
    }
  },
  info: (message, meta = {}) => {
    if (shouldLog('info')) {
      console.info(`[INFO] ${message}`, meta);
    }
  },
  http: (message, meta = {}) => {
    if (shouldLog('http')) {
      console.log(`[HTTP] ${message}`, meta);
    }
  },
  debug: (message, meta = {}) => {
    if (shouldLog('debug')) {
      console.debug(`[DEBUG] ${message}`, meta);
    }
  },
};
