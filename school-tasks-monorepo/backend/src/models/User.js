// Modelo de Usuario para la base de datos
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Esquema del usuario
const userSchema = new mongoose.Schema({
  // Información básica del usuario
  name: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true
  },
  
  email: {
    type: String,
    required: [true, 'El email es obligatorio'],
    unique: true,
    lowercase: true,
    trim: true
  },
  
  passwordHash: {
    type: String,
    required: [true, 'La contraseña es obligatoria']
  },
  
  role: {
    type: String,
    enum: ['profesor', 'estudiante'],
    required: [true, 'El rol es obligatorio']
  }
}, {
  timestamps: true // Agrega createdAt y updatedAt automáticamente
});

// Middleware para encriptar contraseña antes de guardar
userSchema.pre('save', async function(next) {
  // Solo encriptar si la contraseña ha sido modificada
  if (!this.isModified('passwordHash')) return next();
  
  try {
    // Generar salt y encriptar contraseña
    const salt = await bcrypt.genSalt(12);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Método para comparar contraseñas
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.passwordHash);
};

// Método para obtener datos públicos del usuario (sin contraseña)
userSchema.methods.toPublicJSON = function() {
  const userObject = this.toObject();
  delete userObject.passwordHash;
  return userObject;
};

// Índices para optimizar consultas
// El índice de email ya se crea automáticamente por unique: true
userSchema.index({ role: 1 });

module.exports = mongoose.model('User', userSchema);
