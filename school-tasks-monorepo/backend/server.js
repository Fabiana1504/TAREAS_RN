// Servidor principal de la aplicación
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

// Establecer variables de entorno por defecto si no existen
process.env.PORT = process.env.PORT || '4000';
process.env.NODE_ENV = process.env.NODE_ENV || 'development';
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://User:User123@cluster0.mvjgp8s.mongodb.net/school-tasks?retryWrites=true&w=majority&appName=Cluster0';
process.env.ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'http://localhost:5173';

// Importar configuración de base de datos
const connectMongo = require('./src/config/db');

// Importar rutas
const authRoutes = require('./src/routes/authRoutes');
const taskRoutes = require('./src/routes/taskRoutes');
const submissionRoutes = require('./src/routes/submissionRoutes');
const userRoutes = require('./src/routes/userRoutes');

// Importar utilidades de errores
const { newAppError } = require('./src/utils/errors');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware de seguridad
app.use(helmet());

// Middleware de CORS - Permitir tanto frontend web como app móvil
app.use(cors({
  origin: [
    process.env.ALLOWED_ORIGIN || 'http://localhost:5173', // Frontend web
    'http://localhost:8081', // App móvil en web
    'http://10.0.2.2:4000' // Android emulator (opcional)
  ],
  credentials: false
}));

// Rate limiting: 100 requests per 15 minutes
const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests por ventana
  message: {
    message: 'Demasiadas peticiones desde esta IP, intenta de nuevo en 15 minutos',
    errorCode: 'RATE_LIMIT_EXCEEDED'
  }
});
app.use(rateLimiter);

// Middleware de logging
app.use(morgan('dev'));

// Middleware para parsear JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (PDFs subidos)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rutas de la API bajo /api/v1
// IMPORTANTE: Las rutas más específicas deben ir ANTES que las generales
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/tasks', taskRoutes); // Mover taskRoutes al final para permitir que otras rutas procesen primero
app.use('/api/v1/submissions', submissionRoutes);

// Ruta de prueba para verificar que el servidor funciona
app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'Servidor funcionando correctamente',
    timestamp: new Date().toISOString()
  });
});

// Middleware para manejar rutas no encontradas (404)
app.use('*', (req, res) => {
  res.status(404).json({ 
    message: 'Ruta no encontrada',
    errorCode: 'NOT_FOUND',
    details: {
      path: req.originalUrl,
      method: req.method
    }
  });
});

// Middleware central para manejo de errores
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  // Si es un error de la aplicación
  if (err.isAppError) {
    return res.status(err.statusCode).json({
      message: err.message,
      errorCode: err.errorCode,
      details: err.details || null
    });
  }
  
  // Error interno del servidor
  res.status(500).json({
    message: 'Error interno del servidor',
    errorCode: 'INTERNAL_SERVER_ERROR',
    details: process.env.NODE_ENV === 'development' ? err.message : null
  });
});

// Función para conectar a MongoDB
async function startServer() {
  try {
    // Conectar a MongoDB
    await connectMongo();
    console.log('✅ Conectado a MongoDB exitosamente');
    
    // Iniciar servidor
    app.listen(PORT, () => {
      console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
      console.log(`📱 Frontend Web: ${process.env.ALLOWED_ORIGIN || 'http://localhost:5173'}`);
      console.log(`📱 App Móvil: http://localhost:8081`);
      console.log(`🔗 API: http://localhost:${PORT}/api/v1`);
    });
  } catch (error) {
    console.error('❌ Error iniciando servidor:', error);
    process.exit(1);
  }
}

// Iniciar servidor
startServer();
