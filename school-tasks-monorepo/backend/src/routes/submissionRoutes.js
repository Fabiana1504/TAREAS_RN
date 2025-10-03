// Rutas de entregas
const express = require('express');
const { submit, updateSubmission, listSubmissionsByTask, mySubmissions, getSubmission, deleteSubmission } = require('../controllers/submissionController');
const { verifyToken, requireRole } = require('../middlewares/auth');
const { uploadPDF } = require('../middlewares/upload');

const router = express.Router();

// POST /tasks/:taskId/submissions - Enviar entrega para una tarea (estudiante)
router.post('/tasks/:taskId/submissions', [
  verifyToken,
  requireRole('estudiante'),
  uploadPDF
], submit);

// Ruta adicional para coincidir con el patrón usado en el frontend
router.post('/tasks/:taskId/submissions', [
  verifyToken,
  requireRole('estudiante'),
  uploadPDF
], submit);

// PUT /submissions/:id - Actualizar entrega (estudiante propietario)
router.put('/:id', [
  verifyToken,
  requireRole('estudiante'),
  uploadPDF
], updateSubmission);

// GET /tasks/:taskId/submissions - Listar entregas por tarea (profesor)
router.get('/tasks/:taskId/submissions', [
  verifyToken,
  requireRole('profesor')
], listSubmissionsByTask);

// GET /submissions/mine - Obtener mis entregas (estudiante)
router.get('/mine', [
  verifyToken,
  requireRole('estudiante')
], mySubmissions);

// GET /submissions/:id - Obtener entrega por ID
router.get('/:id', verifyToken, getSubmission);

// DELETE /submissions/:id - Eliminar entrega (estudiante propietario o profesor creador de la tarea)
router.delete('/:id', verifyToken, deleteSubmission);

module.exports = router;
