/**
 * Standardized error class for all PureMark service layer operations.
 * 
 * Provides a consistent error contract: all services throw ServiceError,
 * all callers catch ServiceError. Eliminates the inconsistent return-null-vs-throw pattern.
 */
export class ServiceError extends Error {
  /**
   * @param {string} message - Human-readable error description
   * @param {string} code - Machine-readable error code (see constants below)
   * @param {Error} [cause] - The original underlying error
   */
  constructor(message, code = ServiceError.UNKNOWN, cause = null) {
    super(message);
    this.name = 'ServiceError';
    this.code = code;
    this.cause = cause;
  }
}

// Error code constants
ServiceError.AUTH_FAILED = 'AUTH_FAILED';
ServiceError.NETWORK_ERROR = 'NETWORK_ERROR';
ServiceError.VALIDATION_ERROR = 'VALIDATION_ERROR';
ServiceError.NOT_FOUND = 'NOT_FOUND';
ServiceError.BLOCKCHAIN_ERROR = 'BLOCKCHAIN_ERROR';
ServiceError.STORAGE_ERROR = 'STORAGE_ERROR';
ServiceError.UNKNOWN = 'UNKNOWN';
