// Rutas de entregas
const express = require('express');
const { body, query, param } = require('express-validator');
const { 
  createSubmission, 
  getSubmissions, 
  getSubmissionById, 
  updateSubmission, 
  gradeSubmission,
  deleteSubmission
} = require('../controllers/submissionController');
const { authenticateToken, requireRole } = require('../middlewares/auth');
const { uploadSubmissionFiles, validateUploadedFiles } = require('../middlewares/upload');

const router = express.Router();

// Validaciones para crear/actualizar entrega
const submissionValidation = [
  body('taskId')
    .isMongoId()
    .withMessage('ID de tarea inválido'),
  
  body('textContent')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('El contenido de texto no puede exceder 5000 caracteres'),
  
  body('studentComments')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Los comentarios del estudiante no pueden exceder 500 caracteres')
];

// Validaciones para calificar entrega
const gradeValidation = [
  body('grade')
    .isInt({ min: 0, max: 100 })
    .withMessage('La calificación debe ser entre 0 y 100'),
  
  body('teacherComments')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Los comentarios del profesor no pueden exceder 1000 caracteres'),
  
  body('latePenalty')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('La penalización por entrega tardía debe ser entre 0 y 100')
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
    .isIn(['submittedAt', 'grade', 'status'])
    .withMessage('Campo de ordenamiento inválido'),
  
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Orden inválido'),
  
  query('status')
    .optional()
    .isIn(['submitted', 'graded', 'returned'])
    .withMessage('Estado inválido'),
  
  query('taskId')
    .optional()
    .isMongoId()
    .withMessage('ID de tarea inválido'),
  
  query('studentId')
    .optional()
    .isMongoId()
    .withMessage('ID de estudiante inválido')
];

// Validaciones para parámetros
const paramValidation = [
  param('id')
    .isMongoId()
    .withMessage('ID de entrega inválido')
];

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Rutas públicas (autenticadas)
router.get('/', queryValidation, getSubmissions);
router.get('/:id', paramValidation, getSubmissionById);

// Rutas para estudiantes
router.post('/', uploadSubmissionFiles, validateUploadedFiles, submissionValidation, createSubmission);
router.put('/:id', uploadSubmissionFiles, validateUploadedFiles, paramValidation, submissionValidation, updateSubmission);
router.delete('/:id', paramValidation, deleteSubmission);

// Rutas para profesores y admins (calificar entregas)
router.patch('/:id/grade', requireRole('teacher', 'admin'), paramValidation, gradeValidation, gradeSubmission);

module.exports = router;
