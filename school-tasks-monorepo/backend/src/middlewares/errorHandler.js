// Middleware global para manejo de errores
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  
  // Log del error para debugging
  console.error('❌ Error:', err);
  
  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = {
      message: `Error de validación: ${message}`,
      statusCode: 400,
      code: 'VALIDATION_ERROR'
    };
  }
  
  // Error de duplicado en MongoDB
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const value = err.keyValue[field];
    error = {
      message: `${field} '${value}' ya existe`,
      statusCode: 400,
      code: 'DUPLICATE_ERROR',
      field: field
    };
  }
  
  // Error de ObjectId inválido
  if (err.name === 'CastError') {
    error = {
      message: 'ID de recurso inválido',
      statusCode: 400,
      code: 'INVALID_ID'
    };
  }
  
  // Error de JWT
  if (err.name === 'JsonWebTokenError') {
    error = {
      message: 'Token inválido',
      statusCode: 401,
      code: 'INVALID_TOKEN'
    };
  }
  
  // Error de JWT expirado
  if (err.name === 'TokenExpiredError') {
    error = {
      message: 'Token expirado',
      statusCode: 401,
      code: 'TOKEN_EXPIRED'
    };
  }
  
  // Error de archivo demasiado grande
  if (err.code === 'LIMIT_FILE_SIZE') {
    error = {
      message: 'El archivo es demasiado grande',
      statusCode: 413,
      code: 'FILE_TOO_LARGE'
    };
  }
  
  // Error de tipo de archivo no permitido
  if (err.code === 'INVALID_FILE_TYPE') {
    error = {
      message: 'Tipo de archivo no permitido',
      statusCode: 400,
      code: 'INVALID_FILE_TYPE'
    };
  }
  
  // Error de límite de archivos
  if (err.code === 'LIMIT_FILE_COUNT') {
    error = {
      message: 'Demasiados archivos',
      statusCode: 400,
      code: 'TOO_MANY_FILES'
    };
  }
  
  // Error de conexión a base de datos
  if (err.name === 'MongoNetworkError' || err.name === 'MongoTimeoutError') {
    error = {
      message: 'Error de conexión a la base de datos',
      statusCode: 503,
      code: 'DATABASE_ERROR'
    };
  }
  
  // Respuesta de error
  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Error interno del servidor',
    code: error.code || 'INTERNAL_ERROR',
    ...(process.env.NODE_ENV === 'development' && { 
      stack: err.stack,
      details: err 
    })
  });
};

module.exports = errorHandler;
