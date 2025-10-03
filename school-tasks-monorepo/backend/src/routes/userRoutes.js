// Rutas de usuarios
const express = require('express');
const { listUsers, getUser } = require('../controllers/userController');
const { verifyToken } = require('../middlewares/auth');

const router = express.Router();

// GET /users - Listar usuarios (filtrado por rol para demo)
router.get('/', verifyToken, listUsers);

// GET /users/:id - Obtener usuario por ID
router.get('/:id', verifyToken, getUser);

module.exports = router;
