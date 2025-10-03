// Utilidades de validación personalizadas
const { body } = require('express-validator');

// Validar que una fecha sea futura
const isFutureDate = (value) => {
  const date = new Date(value);
  const now = new Date();
  
  if (date <= now) {
    throw new Error('La fecha debe ser en el futuro');
  }
  
  return true;
};

// Validar que un archivo tenga un tipo permitido
const isValidFileType = (allowedTypes) => {
  return (value) => {
    if (!value) return true; // Campo opcional
    
    const fileTypes = Array.isArray(value) ? value : [value];
    
    for (const fileType of fileTypes) {
      if (!allowedTypes.includes(fileType.toLowerCase())) {
        throw new Error(`Tipo de archivo no permitido. Tipos permitidos: ${allowedTypes.join(', ')}`);
      }
    }
    
    return true;
  };
};

// Validar que un array no esté vacío
const isNonEmptyArray = (value) => {
  if (!Array.isArray(value)) {
    throw new Error('Debe ser un array');
  }
  
  if (value.length === 0) {
    throw new Error('El array no puede estar vacío');
  }
  
  return true;
};

// Validar que un string no contenga caracteres especiales peligrosos
const isSafeString = (value) => {
  if (!value) return true; // Campo opcional
  
  // Patrón para detectar caracteres potencialmente peligrosos
  const dangerousPattern = /[<>\"'%;()&+]/;
  
  if (dangerousPattern.test(value)) {
    throw new Error('El texto contiene caracteres no permitidos');
  }
  
  return true;
};

// Validar formato de ID de estudiante
const isValidStudentId = (value) => {
  if (!value) return true; // Campo opcional
  
  // Patrón para ID de estudiante: letras y números, longitud 3-20
  const studentIdPattern = /^[A-Za-z0-9]{3,20}$/;
  
  if (!studentIdPattern.test(value)) {
    throw new Error('ID de estudiante inválido. Debe contener solo letras y números (3-20 caracteres)');
  }
  
  return true;
};

// Validar que un número esté en un rango específico
const isInRange = (min, max) => {
  return (value) => {
    const num = Number(value);
    
    if (isNaN(num)) {
      throw new Error('Debe ser un número válido');
    }
    
    if (num < min || num > max) {
      throw new Error(`El valor debe estar entre ${min} y ${max}`);
    }
    
    return true;
  };
};

// Validar que una contraseña sea segura
const isStrongPassword = (value) => {
  if (!value) return true; // Campo opcional
  
  // Mínimo 6 caracteres, al menos una letra y un número
  const strongPasswordPattern = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/;
  
  if (!strongPasswordPattern.test(value)) {
    throw new Error('La contraseña debe tener al menos 6 caracteres, incluyendo al menos una letra y un número');
  }
  
  return true;
};

// Validar formato de email personalizado
const isValidEmail = (value) => {
  if (!value) return true; // Campo opcional
  
  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  
  if (!emailPattern.test(value)) {
    throw new Error('Formato de email inválido');
  }
  
  return true;
};

// Validar que un archivo no exceda un tamaño máximo
const isValidFileSize = (maxSizeInMB) => {
  return (value) => {
    if (!value) return true; // Campo opcional
    
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    
    if (value > maxSizeInBytes) {
      throw new Error(`El archivo no puede exceder ${maxSizeInMB}MB`);
    }
    
    return true;
  };
};

// Validar que un array de tags no exceda un número máximo
const isValidTagsArray = (maxTags) => {
  return (value) => {
    if (!value) return true; // Campo opcional
    
    if (!Array.isArray(value)) {
      throw new Error('Debe ser un array');
    }
    
    if (value.length > maxTags) {
      throw new Error(`No se pueden tener más de ${maxTags} tags`);
    }
    
    // Validar cada tag
    for (const tag of value) {
      if (typeof tag !== 'string' || tag.trim().length === 0) {
        throw new Error('Cada tag debe ser una cadena no vacía');
      }
      
      if (tag.length > 20) {
        throw new Error('Cada tag no puede exceder 20 caracteres');
      }
    }
    
    return true;
  };
};

module.exports = {
  isFutureDate,
  isValidFileType,
  isNonEmptyArray,
  isSafeString,
  isValidStudentId,
  isInRange,
  isStrongPassword,
  isValidEmail,
  isValidFileSize,
  isValidTagsArray
};
