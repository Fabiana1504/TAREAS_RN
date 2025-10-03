// Rutas de autenticación
const express = require('express');
const { body } = require('express-validator');
const { register, login, me } = require('../controllers/authController');
const { verifyToken } = require('../middlewares/auth');

const router = express.Router();

// POST /auth/register - Registro de usuario
router.post('/register', [
  body('name')
    .trim()
    .isLength({ min: 3, max: 60 })
    .withMessage('El nombre debe tener entre 3 y 60 caracteres'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email inválido'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('role')
    .isIn(['profesor', 'estudiante'])
    .withMessage('El rol debe ser profesor o estudiante')
], register);

// POST /auth/login - Inicio de sesión
router.post('/login', [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email inválido'),
  body('password')
    .notEmpty()
    .withMessage('La contraseña es obligatoria')
], login);

// GET /auth/me - Obtener perfil del usuario autenticado
router.get('/me', verifyToken, me);

module.exports = router;
