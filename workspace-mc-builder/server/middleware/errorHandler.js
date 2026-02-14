/**
 * Error Handler Middleware
 * Formats consistent JSON error responses
 */

import { logger } from '../utils/logger.js';

export function errorHandlerMiddleware(err, req, res, next) {
  logger.error('Request error', {
    method: req.method,
    path: req.path,
    error: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  // Don't expose stack traces in production
  const response = {
    error: true,
    message,
  };

  if (process.env.NODE_ENV === 'development' && err.stack) {
    response.stack = err.stack;
  }

  // Validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    response.message = 'Validation error';
    response.details = err.details || {};
  }

  // Not found
  if (err.name === 'NotFoundError') {
    statusCode = 404;
  }

  res.status(statusCode).json(response);
}
