// Middleware para manejo de subida de archivos PDF
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configuración de almacenamiento
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Crear directorio de subidas si no existe
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  
  filename: (req, file, cb) => {
    // Generar nombre único: timestamp-originalname
    const filename = `${Date.now()}-${file.originalname}`;
    cb(null, filename);
  }
});

// Filtro para permitir solo PDFs
const fileFilter = (req, file, cb) => {
  // Solo permitir archivos PDF
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    const error = new Error('Solo se permiten archivos PDF');
    error.code = 'INVALID_FILE_TYPE';
    cb(error, false);
  }
};

// Configuración de multer para PDFs
const uploadPDF = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB máximo
    files: 1 // Solo un archivo por vez
  }
});

// Middleware para subir un solo archivo PDF
const uploadSinglePDF = uploadPDF.single('file');

// Función para eliminar archivos
const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
  } catch (error) {
    console.error('Error eliminando archivo:', error);
  }
  return false;
};

module.exports = {
  uploadPDF: uploadSinglePDF,
  deleteFile
};
