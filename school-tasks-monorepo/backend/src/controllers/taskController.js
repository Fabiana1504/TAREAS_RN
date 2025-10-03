// Controlador de tareas
const Task = require('../models/Task');
const { validationResult } = require('express-validator');
const { createValidationError, createNotFoundError, createForbiddenError } = require('../utils/errors');

// Crear nueva tarea (solo profesores)
const createTask = async (req, res, next) => {
  try {
    console.log('📝 Creando nueva tarea...');
    console.log('👤 Usuario:', req.user ? req.user.email : 'No encontrado');
    console.log('🎭 Rol:', req.user ? req.user.role : 'No encontrado');
    console.log('📋 Datos recibidos:', req.body);
    
    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Errores de validación:', errors.array());
      return next(createValidationError('Datos de entrada inválidos', errors.array()));
    }
    
    const { title, description, dueDate } = req.body;
    
    // Crear nueva tarea
    const task = new Task({
      title,
      description,
      dueDate,
      createdBy: req.user._id
    });
    
    console.log('💾 Guardando tarea...');
    await task.save();
    
    // Poblar información del creador
    await task.populate('createdBy', 'name email role');
    
    console.log('✅ Tarea creada exitosamente:', task._id);
    res.status(201).json({
      message: 'Tarea creada exitosamente',
      task
    });
    
  } catch (error) {
    console.error('❌ Error creando tarea:', error);
    next(error);
  }
};

// Listar tareas con paginación y búsqueda
const listTasks = async (req, res, next) => {
  try {
    console.log('📋 Iniciando listado de tareas...');
    console.log('👤 Usuario:', req.user ? req.user.email : 'No autenticado');
    console.log('📊 Query params:', req.query);
    
    const { 
      page = 1, 
      limit = 10, 
      q: search
    } = req.query;
    
    // Construir filtros
    const filters = {};
    
    // Búsqueda por título o descripción
    if (search) {
      filters.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }
    
    console.log('🔍 Filtros aplicados:', filters);
    
    // Configurar paginación
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    console.log('📄 Configuración de paginación - skip:', skip, 'limit:', parseInt(limit));
    
    // Ejecutar consulta
    console.log('🔍 Ejecutando consulta a la base de datos...');
    const tasks = await Task.find(filters)
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    console.log('✅ Tareas encontradas:', tasks.length);
    
    // Contar total de documentos
    console.log('🔢 Contando total de documentos...');
    const total = await Task.countDocuments(filters);
    
    console.log('📊 Total de tareas:', total);
    
    const response = {
      tasks,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    };
    
    console.log('📤 Enviando respuesta:', { tasksCount: tasks.length, total });
    res.json(response);
    
  } catch (error) {
    console.error('❌ Error en listTasks:', error);
    next(error);
  }
};

// Obtener tarea por ID
const getTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const task = await Task.findById(id)
      .populate('createdBy', 'name email role');
    
    if (!task) {
      return next(createNotFoundError('Tarea no encontrada'));
    }
    
    res.json({ task });
    
  } catch (error) {
    next(error);
  }
};

// Actualizar tarea (solo el profesor que la creó)
const updateTask = async (req, res, next) => {
  try {
    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(createValidationError('Datos de entrada inválidos', errors.array()));
    }
    
    const { id } = req.params;
    const updates = req.body;
    
    // Buscar tarea
    const task = await Task.findById(id);
    
    if (!task) {
      return next(createNotFoundError('Tarea no encontrada'));
    }
    
    // Verificar permisos (solo el profesor creador puede editar)
    if (task.createdBy.toString() !== req.user.id.toString()) {
      return next(createForbiddenError('No tienes permisos para editar esta tarea'));
    }
    
    // Actualizar tarea
    const updatedTask = await Task.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email role');
    
    res.json({
      message: 'Tarea actualizada exitosamente',
      task: updatedTask
    });
    
  } catch (error) {
    next(error);
  }
};

// Eliminar tarea (solo el profesor que la creó)
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Buscar tarea
    const task = await Task.findById(id);
    
    if (!task) {
      return next(createNotFoundError('Tarea no encontrada'));
    }
    
    // Verificar permisos (solo el profesor creador puede eliminar)
    if (task.createdBy.toString() !== req.user.id.toString()) {
      return next(createForbiddenError('No tienes permisos para eliminar esta tarea'));
    }
    
    // Eliminar tarea
    await Task.findByIdAndDelete(id);
    
    res.json({
      message: 'Tarea eliminada exitosamente'
    });
    
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  listTasks,
  getTask,
  updateTask,
  deleteTask
};
