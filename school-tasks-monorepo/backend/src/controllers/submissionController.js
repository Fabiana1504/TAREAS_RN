// Controlador de entregas
const Submission = require('../models/Submission');
const Task = require('../models/Task');
const { validationResult } = require('express-validator');
const { deleteFile } = require('../middlewares/upload');
const { createValidationError, createNotFoundError, createForbiddenError, createConflictError } = require('../utils/errors');

// Enviar entrega para una tarea (estudiante)
const submit = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const studentId = req.user._id;
    
    // Verificar que la tarea existe
    const task = await Task.findById(taskId);
    if (!task) {
      return next(createNotFoundError('Tarea no encontrada'));
    }
    
    // Verificar si ya existe una entrega para esta tarea
    const existingSubmission = await Submission.findOne({
      task: taskId,
      student: studentId
    });
    
    if (existingSubmission) {
      // Si ya existe una entrega, actualizarla en lugar de crear una nueva
      console.log('📝 Actualizando entrega existente:', existingSubmission._id);
      
      // Verificar que el archivo es PDF
      if (req.file.mimetype !== 'application/pdf') {
        // Limpiar archivo subido
        deleteFile(req.file.path);
        return next(createValidationError('Solo se permiten archivos PDF'));
      }
      
      // Eliminar archivo anterior
      deleteFile(existingSubmission.filePath);
      
      // Actualizar información del archivo
      existingSubmission.fileName = req.file.filename;
      existingSubmission.filePath = req.file.path;
      existingSubmission.fileSize = req.file.size;
      existingSubmission.mimeType = req.file.mimetype;
      existingSubmission.uploadedAt = new Date();
      
      await existingSubmission.save();
      
      // Poblar información del estudiante
      await existingSubmission.populate('student', 'name email');
      
      return res.status(200).json({
        message: 'Entrega actualizada exitosamente',
        submission: existingSubmission
      });
    }
    
    // Verificar que se subió un archivo
    if (!req.file) {
      return next(createValidationError('Se requiere un archivo PDF'));
    }
    
    // Verificar que el archivo es PDF
    if (req.file.mimetype !== 'application/pdf') {
      // Limpiar archivo subido
      deleteFile(req.file.path);
      return next(createValidationError('Solo se permiten archivos PDF'));
    }
    
    // Crear nueva entrega
    const submission = new Submission({
      task: taskId,
      student: studentId,
      fileName: req.file.filename,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype
    });
    
    await submission.save();
    
    // Poblar información del estudiante
    await submission.populate('student', 'name email');
    
    res.status(201).json({
      message: 'Entrega enviada exitosamente',
      submission
    });
    
  } catch (error) {
    // Limpiar archivo subido en caso de error
    if (req.file) {
      deleteFile(req.file.path);
    }
    next(error);
  }
};

// Actualizar entrega (estudiante propietario)
const updateSubmission = async (req, res, next) => {
  try {
    const { id } = req.params;
    const studentId = req.user._id;
    
    // Buscar entrega
    const submission = await Submission.findById(id);
    
    if (!submission) {
      return next(createNotFoundError('Entrega no encontrada'));
    }
    
    // Verificar permisos (solo el estudiante propietario puede actualizar)
    if (submission.student.toString() !== studentId.toString()) {
      return next(createForbiddenError('No tienes permisos para actualizar esta entrega'));
    }
    
    // Verificar que se subió un archivo
    if (!req.file) {
      return next(createValidationError('Se requiere un archivo PDF'));
    }
    
    // Verificar que el archivo es PDF
    if (req.file.mimetype !== 'application/pdf') {
      // Limpiar archivo subido
      deleteFile(req.file.path);
      return next(createValidationError('Solo se permiten archivos PDF'));
    }
    
    // Eliminar archivo anterior
    deleteFile(submission.filePath);
    
    // Actualizar información del archivo
    submission.fileName = req.file.filename;
    submission.filePath = req.file.path;
    submission.fileSize = req.file.size;
    submission.mimeType = req.file.mimetype;
    submission.uploadedAt = new Date();
    
    await submission.save();
    
    res.json({
      message: 'Entrega actualizada exitosamente',
      submission
    });
    
  } catch (error) {
    // Limpiar archivo subido en caso de error
    if (req.file) {
      deleteFile(req.file.path);
    }
    next(error);
  }
};

// Listar entregas por tarea (profesor)
const listSubmissionsByTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    console.log('📋 Listando entregas para tarea:', taskId);
    console.log('👤 Usuario solicitante:', req.user.email, req.user.role);
    
    // Verificar que la tarea existe
    const task = await Task.findById(taskId);
    if (!task) {
      console.log('❌ Tarea no encontrada:', taskId);
      return next(createNotFoundError('Tarea no encontrada'));
    }
    
    console.log('✅ Tarea encontrada:', task.title);
    console.log('👨‍🏫 Creador de la tarea:', task.createdBy);
    console.log('👤 Usuario actual:', req.user.id);
    
    // Verificar permisos (solo el profesor creador puede ver las entregas)
    if (task.createdBy.toString() !== req.user.id.toString()) {
      console.log('❌ Sin permisos para ver entregas de esta tarea');
      return next(createForbiddenError('No tienes permisos para ver las entregas de esta tarea'));
    }
    
    // Buscar entregas de la tarea
    console.log('🔍 Buscando entregas para tarea:', taskId);
    const submissions = await Submission.find({ task: taskId })
      .populate('student', 'name email')
      .sort({ uploadedAt: -1 });
    
    console.log('📤 Entregas encontradas:', submissions.length);
    submissions.forEach(submission => {
      console.log(`  - ${submission.student.name} (${submission.student.email}): ${submission.fileName}`);
    });
    
    // Agregar URL de descarga a cada entrega
    const submissionsWithDownloadUrl = submissions.map(submission => ({
      ...submission.toObject(),
      downloadUrl: `/uploads/${submission.fileName}`
    }));
    
    res.json({
      submissions: submissionsWithDownloadUrl
    });
    
  } catch (error) {
    console.error('❌ Error listando entregas:', error);
    next(error);
  }
};

// Obtener mis entregas (estudiante)
const mySubmissions = async (req, res, next) => {
  try {
    const studentId = req.user._id;
    
    // Buscar entregas del estudiante
    const submissions = await Submission.find({ student: studentId })
      .populate('task', 'title description dueDate createdBy')
      .sort({ uploadedAt: -1 });
    
    res.json({
      submissions
    });
    
  } catch (error) {
    next(error);
  }
};

// Obtener entrega por ID
const getSubmission = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const submission = await Submission.findById(id)
      .populate('student', 'name email')
      .populate('task', 'title description dueDate createdBy');
    
    if (!submission) {
      return next(createNotFoundError('Entrega no encontrada'));
    }
    
    // Verificar permisos
    const isOwner = submission.student._id.toString() === req.user._id.toString();
    const isTaskCreator = submission.task.createdBy.toString() === req.user.id.toString();
    
    if (!isOwner && !isTaskCreator) {
      return next(createForbiddenError('No tienes permisos para ver esta entrega'));
    }
    
    // Agregar URL de descarga
    const submissionWithDownloadUrl = {
      ...submission.toObject(),
      downloadUrl: `/uploads/${submission.fileName}`
    };
    
    res.json({ submission: submissionWithDownloadUrl });
    
  } catch (error) {
    next(error);
  }
};

// Eliminar entrega
const deleteSubmission = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Buscar entrega
    const submission = await Submission.findById(id)
      .populate('task', 'createdBy');
    
    if (!submission) {
      return next(createNotFoundError('Entrega no encontrada'));
    }
    
    // Verificar permisos (estudiante propietario o profesor creador de la tarea)
    const isOwner = submission.student.toString() === req.user._id.toString();
    const isTaskCreator = submission.task.createdBy.toString() === req.user.id.toString();
    
    if (!isOwner && !isTaskCreator) {
      return next(createForbiddenError('No tienes permisos para eliminar esta entrega'));
    }
    
    // Eliminar archivo
    deleteFile(submission.filePath);
    
    // Eliminar entrega
    await Submission.findByIdAndDelete(id);
    
    res.json({
      message: 'Entrega eliminada exitosamente'
    });
    
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submit,
  updateSubmission,
  listSubmissionsByTask,
  mySubmissions,
  getSubmission,
  deleteSubmission
};
