// Utilidades para manejo de errores estandarizados

// Clase personalizada para errores de la aplicación
class AppError extends Error {
  constructor(statusCode, errorCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
    this.isAppError = true;
    
    // Capturar el stack trace
    Error.captureStackTrace(this, this.constructor);
  }
}

// Función helper para crear errores de la aplicación
const newAppError = (statusCode, errorCode, message, details = null) => {
  return new AppError(statusCode, errorCode, message, details);
};

// Códigos de error comunes
const ERROR_CODES = {
  // Errores de validación
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',
  
  // Errores de autenticación
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_TOKEN: 'INVALID_TOKEN',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  
  // Errores de autorización
  FORBIDDEN: 'FORBIDDEN',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  
  // Errores de recursos
  NOT_FOUND: 'NOT_FOUND',
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  DUPLICATE_RESOURCE: 'DUPLICATE_RESOURCE',
  
  // Errores de archivos
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
  FILE_UPLOAD_ERROR: 'FILE_UPLOAD_ERROR',
  
  // Errores de base de datos
  DATABASE_ERROR: 'DATABASE_ERROR',
  CONNECTION_ERROR: 'CONNECTION_ERROR',
  
  // Errores de servidor
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  
  // Errores de rate limiting
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED'
};

// Funciones helper para errores comunes
const createValidationError = (message, details = null) => {
  return newAppError(400, ERROR_CODES.VALIDATION_ERROR, message, details);
};

const createUnauthorizedError = (message = 'No autorizado') => {
  return newAppError(401, ERROR_CODES.UNAUTHORIZED, message);
};

const createForbiddenError = (message = 'Acceso denegado') => {
  return newAppError(403, ERROR_CODES.FORBIDDEN, message);
};

const createNotFoundError = (message = 'Recurso no encontrado') => {
  return newAppError(404, ERROR_CODES.NOT_FOUND, message);
};

const createConflictError = (message = 'Conflicto de recursos') => {
  return newAppError(409, ERROR_CODES.DUPLICATE_RESOURCE, message);
};

const createInternalError = (message = 'Error interno del servidor') => {
  return newAppError(500, ERROR_CODES.INTERNAL_SERVER_ERROR, message);
};

module.exports = {
  AppError,
  newAppError,
  ERROR_CODES,
  createValidationError,
  createUnauthorizedError,
  createForbiddenError,
  createNotFoundError,
  createConflictError,
  createInternalError
};
