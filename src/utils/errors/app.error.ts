/**
 * @file app.error.ts
 *
 * Defines the base Application Error class and specific error types.
 * Refactored to use class inheritance for cleaner code and better stack traces.
 */

/**
 * Base class for all application-specific errors.
 * Extends the built-in Error class to ensure compatibility with standard error handling.
 */
export class AppError extends Error {
  public statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Represents an internal server error (HTTP 500).
 */
export class InternalServerError extends AppError {
  constructor(message: string = "Internal Server Error") {
    super(500, message);
  }
}

/**
 * Represents a Bad Request error (HTTP 400).
 * Used when the client sends invalid input or malformed requests.
 */
export class BadRequestError extends AppError {
  constructor(message: string = "Bad Request") {
    super(400, message);
  }
}

/**
 * Represents a Not Found error (HTTP 404).
 * Used when a requested resource cannot be found.
 */
export class NotFoundError extends AppError {
  constructor(message: string = "Resource Not Found") {
    super(404, message);
  }
}

/**
 * Represents an Unauthorized error (HTTP 401).
 * Used when authentication is required and has failed or hasn't been provided.
 */
export class UnauthorizedError extends AppError {
  constructor(message: string = "Unauthorized") {
    super(401, message);
  }
}

/**
 * Represents a Forbidden error (HTTP 403).
 * Used when the client is authenticated but does not have permission to access the resource.
 */
export class ForbiddenError extends AppError {
  constructor(message: string = "Forbidden") {
    super(403, message);
  }
}

/**
 * Represents a Conflict error (HTTP 409).
 * Used when the request cannot be completed due to a conflict with the current state (e.g., duplicate email).
 */
export class ConflictError extends AppError {
  constructor(message: string = "Conflict") {
    super(409, message);
  }
}

/**
 * Represents a Not Implemented error (HTTP 501).
 * Used when functionality is not yet supported.
 */
export class NotImplementedError extends AppError {
  constructor(message: string = "Not Implemented") {
    super(501, message);
  }
}
