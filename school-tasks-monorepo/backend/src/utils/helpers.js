// Utilidades y funciones auxiliares
const path = require('path');
const fs = require('fs');

// Formatear fecha para mostrar
const formatDate = (date, options = {}) => {
  const defaultOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Mexico_City'
  };
  
  return new Date(date).toLocaleDateString('es-MX', { ...defaultOptions, ...options });
};

// Formatear fecha relativa (hace X tiempo)
const formatRelativeTime = (date) => {
  const now = new Date();
  const diffInSeconds = Math.floor((now - new Date(date)) / 1000);
  
  if (diffInSeconds < 60) {
    return 'hace un momento';
  }
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `hace ${diffInMinutes} minuto${diffInMinutes > 1 ? 's' : ''}`;
  }
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `hace ${diffInHours} hora${diffInHours > 1 ? 's' : ''}`;
  }
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `hace ${diffInDays} día${diffInDays > 1 ? 's' : ''}`;
  }
  
  const diffInWeeks = Math.floor(diffInDays / 7);
  if (diffInWeeks < 4) {
    return `hace ${diffInWeeks} semana${diffInWeeks > 1 ? 's' : ''}`;
  }
  
  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return `hace ${diffInMonths} mes${diffInMonths > 1 ? 'es' : ''}`;
  }
  
  const diffInYears = Math.floor(diffInDays / 365);
  return `hace ${diffInYears} año${diffInYears > 1 ? 's' : ''}`;
};

// Formatear tamaño de archivo
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Generar nombre de archivo único
const generateUniqueFilename = (originalName) => {
  const timestamp = Date.now();
  const random = Math.round(Math.random() * 1E9);
  const extension = path.extname(originalName);
  const nameWithoutExt = path.basename(originalName, extension);
  
  return `${nameWithoutExt}-${timestamp}-${random}${extension}`;
};

// Verificar si un archivo existe
const fileExists = (filePath) => {
  try {
    return fs.existsSync(filePath);
  } catch (error) {
    return false;
  }
};

// Crear directorio si no existe
const ensureDirectoryExists = (dirPath) => {
  try {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error creando directorio:', error);
    return false;
  }
};

// Limpiar texto de caracteres peligrosos
const sanitizeText = (text) => {
  if (!text) return '';
  
  return text
    .replace(/[<>\"'%;()&+]/g, '') // Remover caracteres peligrosos
    .trim()
    .substring(0, 1000); // Limitar longitud
};

// Generar slug a partir de un texto
const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remover caracteres especiales
    .replace(/[\s_-]+/g, '-') // Reemplazar espacios y guiones con un solo guión
    .replace(/^-+|-+$/g, ''); // Remover guiones al inicio y final
};

// Validar formato de email
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Generar código aleatorio
const generateRandomCode = (length = 8) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return result;
};

// Calcular diferencia en días entre dos fechas
const daysDifference = (date1, date2) => {
  const oneDay = 24 * 60 * 60 * 1000; // horas * minutos * segundos * milisegundos
  const firstDate = new Date(date1);
  const secondDate = new Date(date2);
  
  return Math.round(Math.abs((firstDate - secondDate) / oneDay));
};

// Verificar si una fecha está en el pasado
const isPastDate = (date) => {
  return new Date(date) < new Date();
};

// Verificar si una fecha está en el futuro
const isFutureDate = (date) => {
  return new Date(date) > new Date();
};

// Formatear número con separadores de miles
const formatNumber = (number) => {
  return new Intl.NumberFormat('es-MX').format(number);
};

// Capitalizar primera letra de cada palabra
const capitalizeWords = (text) => {
  if (!text) return '';
  
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

// Truncar texto a una longitud específica
const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  
  if (text.length <= maxLength) return text;
  
  return text.substring(0, maxLength).trim() + '...';
};

// Verificar si un string es un ObjectId válido de MongoDB
const isValidObjectId = (id) => {
  const objectIdRegex = /^[0-9a-fA-F]{24}$/;
  return objectIdRegex.test(id);
};

// Generar respuesta de error estandarizada
const createErrorResponse = (message, code = 'ERROR', statusCode = 400) => {
  return {
    success: false,
    error: message,
    code,
    statusCode
  };
};

// Generar respuesta de éxito estandarizada
const createSuccessResponse = (message, data = null) => {
  const response = {
    success: true,
    message
  };
  
  if (data) {
    response.data = data;
  }
  
  return response;
};

module.exports = {
  formatDate,
  formatRelativeTime,
  formatFileSize,
  generateUniqueFilename,
  fileExists,
  ensureDirectoryExists,
  sanitizeText,
  generateSlug,
  isValidEmail,
  generateRandomCode,
  daysDifference,
  isPastDate,
  isFutureDate,
  formatNumber,
  capitalizeWords,
  truncateText,
  isValidObjectId,
  createErrorResponse,
  createSuccessResponse
};
