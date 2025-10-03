// Controlador de usuarios
const User = require('../models/User');
const { createNotFoundError } = require('../utils/errors');

// Listar usuarios (filtrado por rol para demo)
const listUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    
    // Construir filtros
    const filters = {};
    if (role) {
      filters.role = role;
    }
    
    // Buscar usuarios
    const users = await User.find(filters)
      .select('-passwordHash') // Excluir contraseña
      .sort({ createdAt: -1 });
    
    res.json({
      users
    });
    
  } catch (error) {
    next(error);
  }
};

// Obtener usuario por ID
const getUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id)
      .select('-passwordHash'); // Excluir contraseña
    
    if (!user) {
      return next(createNotFoundError('Usuario no encontrado'));
    }
    
    res.json({ user });
    
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listUsers,
  getUser
};
