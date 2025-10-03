
// Configuración de conexión a MongoDB
const mongoose = require('mongoose');

// Función para conectar a MongoDB
const connectMongo = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb+srv://User:User123@cluster0.mvjgp8s.mongodb.net/school-tasks?retryWrites=true&w=majority&appName=Cluster0';
    
    console.log('🔗 Intentando conectar a MongoDB...');
    console.log('📍 URI:', mongoUri.replace(/\/\/.*@/, '//***:***@')); // Ocultar credenciales en el log
    
    // Opciones de conexión (solo opciones compatibles con MongoDB 8.x)
    const options = {
      maxPoolSize: 10, // Mantener hasta 10 conexiones en el pool
      serverSelectionTimeoutMS: 5000, // Mantener intentando enviar operaciones por 5 segundos
      socketTimeoutMS: 45000, // Cerrar sockets después de 45 segundos de inactividad
    };
    
    // Conectar a la base de datos
    await mongoose.connect(mongoUri, options);
    
    console.log('📡 Conectado a MongoDB exitosamente');
    
    // Eventos de conexión para monitoreo
    mongoose.connection.on('connected', () => {
      console.log('📡 Mongoose conectado a MongoDB');
    });
    
    mongoose.connection.on('error', (err) => {
      console.error('❌ Error de conexión MongoDB:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('📡 Mongoose desconectado de MongoDB');
    });
    
    // Cerrar conexión cuando la aplicación se cierra
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('📡 Conexión MongoDB cerrada por terminación de aplicación');
      process.exit(0);
    });
    
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error.message);
    throw error;
  }
};

module.exports = connectMongo;
