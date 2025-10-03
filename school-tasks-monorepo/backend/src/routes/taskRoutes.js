// Rutas de tareas
const express = require('express');
const { body } = require('express-validator');
const { createTask, listTasks, getTask, updateTask, deleteTask } = require('../controllers/taskController');
const { submit } = require('../controllers/submissionController');
const { verifyToken, requireRole } = require('../middlewares/auth');
const { uploadPDF } = require('../middlewares/upload');

const router = express.Router();

// GET /tasks - Listar tareas con paginación y búsqueda
router.get('/', verifyToken, listTasks);

// GET /tasks/:id - Obtener tarea por ID
router.get('/:id', verifyToken, getTask);

// POST /tasks - Crear nueva tarea (solo profesores)
router.post('/', [
  verifyToken,
  requireRole('profesor'),
  body('title')
    .trim()
    .notEmpty()
    .withMessage('El título es obligatorio'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('La descripción es obligatoria'),
  body('dueDate')
    .isISO8601()
    .withMessage('La fecha de entrega debe ser válida')
], createTask);

// PUT /tasks/:id - Actualizar tarea (solo el profesor que la creó)
router.put('/:id', [
  verifyToken,
  requireRole('profesor'),
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('El título no puede estar vacío'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('La descripción no puede estar vacía'),
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('La fecha de entrega debe ser válida')
], updateTask);

// DELETE /tasks/:id - Eliminar tarea (solo el profesor que la creó)
router.delete('/:id', [
  verifyToken,
  requireRole('profesor')
], deleteTask);

// POST /tasks/:taskId/submissions - Enviar entrega para una tarea (estudiante) - Ruta duplicada para compatibilidad
router.post('/:taskId/submissions', [
  verifyToken,
  requireRole('estudiante'),
  uploadPDF
], submit);

module.exports = router;
