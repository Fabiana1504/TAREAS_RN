// Controlador de autenticación
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const { validationResult } = require('express-validator');
const { createValidationError, createUnauthorizedError, createConflictError } = require('../utils/errors');

// Generar token JWT
const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user._id,
      role: user.role,
      name: user.name
    }, 
    process.env.JWT_SECRET || 'tu_jwt_secret_muy_seguro_aqui', 
    { expiresIn: '2h' } // Token válido por 2 horas
  );
};

// Registro de nuevo usuario
const register = async (req, res, next) => {
  try {
    console.log('🔐 Intentando registrar usuario:', req.body);
    console.log('🔗 Estado de conexión MongoDB:', mongoose.connection.readyState);
    
    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Errores de validación:', errors.array());
      return next(createValidationError('Datos de entrada inválidos', errors.array()));
    }
    
    const { name, email, password, role } = req.body;
    
    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({ email });
    
    if (existingUser) {
      return next(createConflictError('El email ya está registrado'));
    }
    
    // Crear nuevo usuario (la encriptación se hace automáticamente en el modelo)
    const user = new User({
      name,
      email,
      passwordHash: password, // El modelo se encarga de encriptar
      role
    });
    
    await user.save();
    console.log('✅ Usuario guardado exitosamente:', user.email);
    
    // Generar token
    const token = generateToken(user);
    
    // Retornar datos del usuario sin contraseña
    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };
    
    console.log('🎉 Usuario registrado exitosamente');
    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      token,
      user: userResponse
    });
    
  } catch (error) {
    console.error('❌ Error en registro:', error);
    next(error);
  }
};

// Inicio de sesión
const login = async (req, res, next) => {
  try {
    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(createValidationError('Datos de entrada inválidos', errors.array()));
    }
    
    const { email, password } = req.body;
    
    // Buscar usuario por email
    const user = await User.findOne({ email });
    
    if (!user) {
      return next(createUnauthorizedError('Credenciales inválidas'));
    }
    
    // Comparar contraseña usando el método del modelo
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return next(createUnauthorizedError('Credenciales inválidas'));
    }
    
    // Generar token
    const token = generateToken(user);
    
    // Retornar datos del usuario sin contraseña
    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };
    
    res.json({
      message: 'Inicio de sesión exitoso',
      token,
      user: userResponse
    });
    
  } catch (error) {
    next(error);
  }
};

// Obtener perfil del usuario autenticado
const me = async (req, res, next) => {
  try {
    // Retornar datos del usuario sin contraseña
    const userResponse = {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    };
    
    res.json({
      user: userResponse
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  me
};
