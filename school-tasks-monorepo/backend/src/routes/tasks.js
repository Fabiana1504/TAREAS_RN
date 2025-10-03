// Rutas de tareas
const express = require('express');
const { body, query, param } = require('express-validator');
const { 
  createTask, 
  getTasks, 
  getTaskById, 
  updateTask, 
  deleteTask,
  publishTask,
  closeTask,
  getTaskStats
} = require('../controllers/taskController');
const { authenticateToken, requireRole } = require('../middlewares/auth');
const { uploadTaskFiles } = require('../middlewares/upload');

const router = express.Router();

// Validaciones para crear/actualizar tarea
const taskValidation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('El título debe tener entre 3 y 100 caracteres'),
  
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('La descripción debe tener entre 10 y 1000 caracteres'),
  
  body('subject')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('La materia debe tener entre 2 y 50 caracteres'),
  
  body('dueDate')
    .isISO8601()
    .withMessage('Fecha de entrega inválida')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('La fecha de entrega debe ser en el futuro');
      }
      return true;
    }),
  
  body('maxPoints')
    .isInt({ min: 1, max: 100 })
    .withMessage('Los puntos máximos deben ser entre 1 y 100'),
  
  body('isRequired')
    .optional()
    .isBoolean()
    .withMessage('isRequired debe ser un valor booleano'),
  
  body('allowLateSubmission')
    .optional()
    .isBoolean()
    .withMessage('allowLateSubmission debe ser un valor booleano'),
  
  body('submissionType')
    .optional()
    .isIn(['text', 'file', 'both'])
    .withMessage('Tipo de entrega inválido'),
  
  body('allowedFileTypes')
    .optional()
    .isArray()
    .withMessage('allowedFileTypes debe ser un array'),
  
  body('allowedFileTypes.*')
    .optional()
    .isIn(['pdf', 'doc', 'docx', 'txt', 'jpg', 'png'])
    .withMessage('Tipo de archivo no permitido'),
  
  body('maxFileSize')
    .optional()
    .isInt({ min: 1024, max: 104857600 })
    .withMessage('El tamaño máximo de archivo debe ser entre 1KB y 100MB'),
  
  body('tags')
    .optional()
    .isArray()
    .withMessage('tags debe ser un array'),
  
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage('Cada tag debe tener entre 1 y 20 caracteres')
];

// Validaciones para consultas
const queryValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('La página debe ser un número mayor a 0'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('El límite debe ser entre 1 y 100'),
  
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'dueDate', 'title', 'subject'])
    .withMessage('Campo de ordenamiento inválido'),
  
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Orden inválido'),
  
  query('status')
    .optional()
    .isIn(['draft', 'published', 'closed'])
    .withMessage('Estado inválido')
];

// Validaciones para parámetros
const paramValidation = [
  param('id')
    .isMongoId()
    .withMessage('ID de tarea inválido')
];

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Rutas públicas (autenticadas)
router.get('/', queryValidation, getTasks);
router.get('/:id', paramValidation, getTaskById);

// Rutas que requieren ser profesor o admin
router.post('/', requireRole('teacher', 'admin'), uploadTaskFiles, taskValidation, createTask);
router.put('/:id', requireRole('teacher', 'admin'), uploadTaskFiles, paramValidation, taskValidation, updateTask);
router.delete('/:id', requireRole('teacher', 'admin'), paramValidation, deleteTask);
router.patch('/:id/publish', requireRole('teacher', 'admin'), paramValidation, publishTask);
router.patch('/:id/close', requireRole('teacher', 'admin'), paramValidation, closeTask);
router.get('/:id/stats', requireRole('teacher', 'admin'), paramValidation, getTaskStats);

module.exports = router;
