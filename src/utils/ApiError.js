class ApiError extends Error {
  constructor(statusCode, message, isOperational = true, showStack = false, stack = '') {
    super(message);

    this.statusCode = statusCode;
    this.isOperational = isOperational;

    if (showStack) {
      // Only include a stack trace if explicitly requested
      if (stack) {
        this.stack = stack;
      } else {
        Error.captureStackTrace(this, this.constructor);
      }
    } else {
      this.stack = undefined; // Hide stack
    }
  }
}

module.exports = ApiError;
