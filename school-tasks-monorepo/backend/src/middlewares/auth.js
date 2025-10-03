// Middleware de autenticación JWT
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createUnauthorizedError, createForbiddenError } = require('../utils/errors');

// Middleware para verificar token JWT
const verifyToken = async (req, res, next) => {
  try {
    console.log('🔐 Verificando token para ruta:', req.path);
    console.log('📋 Headers recibidos:', req.headers);
    
    // Obtener token del header Authorization: Bearer
    const authHeader = req.headers['authorization'];
    
    // Verificar que existe el header Authorization
    if (!authHeader) {
      console.log('❌ No se encontró header Authorization');
      return next(createUnauthorizedError('Header Authorization requerido'));
    }
    
    // Verificar formato Bearer <token>
    if (!authHeader.startsWith('Bearer ')) {
      return next(createUnauthorizedError('Formato de token inválido. Use: Bearer <token>'));
    }
    
    const token = authHeader.split(' ')[1]; // Bearer TOKEN
    
    // Verificar que existe el token
    if (!token) {
      return next(createUnauthorizedError('Token de acceso requerido'));
    }
    
    // Verificar y decodificar el token
    console.log('🔑 Token recibido:', token.substring(0, 20) + '...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'tu_jwt_secret_muy_seguro_aqui');
    console.log('✅ Token decodificado:', decoded);
    
    // Buscar usuario en la base de datos
    const user = await User.findById(decoded.id).select('-passwordHash');
    
    if (!user) {
      console.log('❌ Usuario no encontrado en BD');
      return next(createUnauthorizedError('Usuario no encontrado'));
    }
    
    console.log('✅ Usuario encontrado:', user.email);
    // Agregar información del usuario a la request
    req.user = user;
    next();
    
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(createUnauthorizedError('Token inválido'));
    }
    
    if (error.name === 'TokenExpiredError') {
      return next(createUnauthorizedError('Token expirado'));
    }
    
    console.error('Error en autenticación:', error);
    next(error);
  }
};

// Middleware para verificar roles específicos
const requireRole = (...roles) => {
  return (req, res, next) => {
    console.log('🔍 Verificando roles requeridos:', roles);
    console.log('👤 Usuario en request:', req.user ? req.user.email : 'No encontrado');
    console.log('🎭 Rol del usuario:', req.user ? req.user.role : 'No encontrado');
    
    if (!req.user) {
      console.log('❌ No hay usuario en la request');
      return next(createUnauthorizedError('Autenticación requerida'));
    }
    
    if (!roles.includes(req.user.role)) {
      console.log(`❌ Rol '${req.user.role}' no está en los roles permitidos: ${roles.join(', ')}`);
      return next(createForbiddenError(`Se requiere uno de los siguientes roles: ${roles.join(', ')}`));
    }
    
    console.log('✅ Rol verificado correctamente');
    next();
  };
};

module.exports = {
  verifyToken,
  requireRole
};
