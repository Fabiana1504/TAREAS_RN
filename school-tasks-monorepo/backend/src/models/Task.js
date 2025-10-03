// Modelo de Tarea para la base de datos
const mongoose = require('mongoose');

// Esquema de la tarea
const taskSchema = new mongoose.Schema({
  // Información básica de la tarea
  title: {
    type: String,
    required: [true, 'El título es obligatorio'],
    trim: true
  },
  
  description: {
    type: String,
    required: [true, 'La descripción es obligatoria'],
    trim: true
  },
  
  // Fecha de entrega
  dueDate: {
    type: Date,
    required: [true, 'La fecha de entrega es obligatoria']
  },
  
  // Usuario que creó la tarea
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'El creador es obligatorio']
  }
}, {
  timestamps: true // Agrega createdAt y updatedAt automáticamente
});

// Índices para optimizar consultas
taskSchema.index({ createdBy: 1 });
taskSchema.index({ dueDate: 1 });
taskSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Task', taskSchema);
