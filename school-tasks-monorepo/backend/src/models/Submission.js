// Modelo de Entrega para la base de datos
const mongoose = require('mongoose');

// Esquema de la entrega
const submissionSchema = new mongoose.Schema({
  // Referencia a la tarea
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: [true, 'La tarea es obligatoria']
  },
  
  // Referencia al estudiante
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'El estudiante es obligatorio']
  },
  
  // Información del archivo
  fileName: {
    type: String,
    required: [true, 'El nombre del archivo es obligatorio']
  },
  
  filePath: {
    type: String,
    required: [true, 'La ruta del archivo es obligatoria']
  },
  
  fileSize: {
    type: Number,
    required: [true, 'El tamaño del archivo es obligatorio']
  },
  
  mimeType: {
    type: String,
    required: [true, 'El tipo MIME es obligatorio']
  },
  
  // Fecha de subida
  uploadedAt: {
    type: Date,
    default: Date.now
  },
  
  // Calificación (opcional)
  grade: {
    type: Number,
    min: [0, 'La calificación no puede ser negativa'],
    max: [100, 'La calificación no puede exceder 100']
  },
  
  // Comentarios del profesor (opcional)
  feedback: {
    type: String,
    trim: true
  }
}, {
  timestamps: true // Agrega createdAt y updatedAt automáticamente
});

// Virtual para obtener la URL pública del archivo
submissionSchema.virtual('fileUrl').get(function() {
  // Construir la URL pública del archivo
  const baseUrl = process.env.API_BASE_URL || 'http://localhost:4000';
  return `${baseUrl}/uploads/${this.filePath}`;
});

// Asegurar que los virtuals se incluyan en JSON
submissionSchema.set('toJSON', { virtuals: true });
submissionSchema.set('toObject', { virtuals: true });

// Índices para optimizar consultas
submissionSchema.index({ task: 1, student: 1 }, { unique: true }); // Un estudiante solo puede entregar una vez por tarea
submissionSchema.index({ student: 1 });
submissionSchema.index({ task: 1 });
submissionSchema.index({ uploadedAt: -1 });

module.exports = mongoose.model('Submission', submissionSchema);
