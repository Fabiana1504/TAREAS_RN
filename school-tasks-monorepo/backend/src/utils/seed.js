// Script de seed para poblar la base de datos con datos de prueba
const mongoose = require('mongoose');
const User = require('../models/User');
const Task = require('../models/Task');
require('dotenv').config();

// Función para conectar a MongoDB
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/school_tasks_db';
    await mongoose.connect(mongoUri);
    console.log('✅ Conectado a MongoDB');
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error);
    process.exit(1);
  }
};

// Función para limpiar la base de datos
const clearDatabase = async () => {
  try {
    await User.deleteMany({});
    await Task.deleteMany({});
    console.log('🧹 Base de datos limpiada');
  } catch (error) {
    console.error('❌ Error limpiando base de datos:', error);
  }
};

// Función para crear usuarios de prueba
const createUsers = async () => {
  try {
    // Crear profesor
    const profesor = new User({
      name: 'Profesor Demo',
      email: 'prof@demo.com',
      passwordHash: '123456', // Se encriptará automáticamente
      role: 'profesor'
    });
    await profesor.save();
    console.log('👨‍🏫 Profesor creado:', profesor.email);

    // Crear estudiantes
    const estudiante1 = new User({
      name: 'Estudiante Uno',
      email: 'estu1@demo.com',
      passwordHash: '123456', // Se encriptará automáticamente
      role: 'estudiante'
    });
    await estudiante1.save();
    console.log('👨‍🎓 Estudiante 1 creado:', estudiante1.email);

    const estudiante2 = new User({
      name: 'Estudiante Dos',
      email: 'estu2@demo.com',
      passwordHash: '123456', // Se encriptará automáticamente
      role: 'estudiante'
    });
    await estudiante2.save();
    console.log('👩‍🎓 Estudiante 2 creado:', estudiante2.email);

    return { profesor, estudiante1, estudiante2 };
  } catch (error) {
    console.error('❌ Error creando usuarios:', error);
    throw error;
  }
};

// Función para crear tarea de prueba
const createSampleTask = async (profesor) => {
  try {
    // Crear tarea con fecha de entrega en 7 días
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7);

    const task = new Task({
      title: 'Tarea de Ejemplo - Análisis de Datos',
      description: 'Realizar un análisis estadístico de los datos proporcionados y presentar los resultados en un informe de máximo 5 páginas.',
      dueDate: dueDate,
      createdBy: profesor._id
    });

    await task.save();
    console.log('📝 Tarea de ejemplo creada:', task.title);
    console.log('📅 Fecha de entrega:', task.dueDate.toLocaleDateString('es-MX'));

    return task;
  } catch (error) {
    console.error('❌ Error creando tarea:', error);
    throw error;
  }
};

// Función principal
const seedDatabase = async () => {
  try {
    console.log('🌱 Iniciando seed de la base de datos...');
    
    // Conectar a la base de datos
    await connectDB();
    
    // Limpiar base de datos
    await clearDatabase();
    
    // Crear usuarios
    const users = await createUsers();
    
    // Crear tarea de ejemplo
    await createSampleTask(users.profesor);
    
    console.log('\n🎉 Seed completado exitosamente!');
    console.log('\n📋 Credenciales de acceso:');
    console.log('👨‍🏫 Profesor:');
    console.log('   Email: prof@demo.com');
    console.log('   Contraseña: 123456');
    console.log('\n👨‍🎓 Estudiante 1:');
    console.log('   Email: estu1@demo.com');
    console.log('   Contraseña: 123456');
    console.log('\n👩‍🎓 Estudiante 2:');
    console.log('   Email: estu2@demo.com');
    console.log('   Contraseña: 123456');
    
  } catch (error) {
    console.error('❌ Error en seed:', error);
  } finally {
    // Cerrar conexión
    await mongoose.connection.close();
    console.log('\n📡 Conexión a MongoDB cerrada');
    process.exit(0);
  }
};

// Ejecutar seed si se llama directamente
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
