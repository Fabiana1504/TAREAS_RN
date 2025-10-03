# 🚀 Backend - School Tasks API

API REST desarrollada con **Node.js + Express + MongoDB** para el sistema de gestión de tareas escolares.

## 📋 Tabla de Contenidos

- [Requisitos](#-requisitos)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Uso](#-uso)
- [API Endpoints](#-api-endpoints)
- [Modelos de Datos](#-modelos-de-datos)
- [Autenticación](#-autenticación)
- [Seguridad](#-seguridad)
- [Estructura del Proyecto](#-estructura-del-proyecto)

## 🔧 Requisitos

- **Node.js**: 18.0.0 o superior
- **MongoDB**: 4.4 o superior
- **NPM**: 8.0.0 o superior

## 🚀 Instalación

```bash
# Navegar al directorio del backend
cd backend

# Instalar dependencias
npm install

# Copiar archivo de configuración
cp env.example.txt .env

# Configurar variables de entorno
# Editar .env con tus valores

# Poblar base de datos con datos demo
npm run seed

# Iniciar servidor de desarrollo
npm run dev
```

El API estará disponible en `http://localhost:4000`

## ⚙️ Configuración

### Variables de Entorno

Crea un archivo `.env` basado en `.env.example`:

```env
# Base de datos (MongoDB Atlas)
MONGO_URI=mongodb+srv://User:User123@cluster0.mvjgp8s.mongodb.net/school-tasks?retryWrites=true&w=majority&appName=Cluster0

# Autenticación
JWT_SECRET=tu-secreto-jwt-super-seguro-aqui

# Servidor
PORT=4000

# CORS
ALLOWED_ORIGIN=http://localhost:5173
```

### Configuración de MongoDB

#### MongoDB Atlas (Ya Configurado)
La base de datos ya está configurada con MongoDB Atlas:
- **Cluster**: Cluster0
- **Base de datos**: school-tasks
- **URI**: Incluida en el archivo `.env`
- **Acceso**: Público con credenciales incluidas

#### Opción Alternativa: MongoDB Local
Si prefieres usar MongoDB local:
```bash
# Instalar MongoDB
# Windows: Descargar desde mongodb.com
# macOS: brew install mongodb-community
# Linux: sudo apt-get install mongodb

# Iniciar MongoDB
# Windows: net start MongoDB
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# Cambiar MONGO_URI en .env a:
# MONGO_URI=mongodb://localhost:27017/school-tasks
```

## 🛠️ Uso

### Comandos Disponibles

```bash
# Servidor de desarrollo con nodemon
npm run dev

# Servidor de producción
npm run start

# Poblar base de datos con datos demo
npm run seed

# Ejecutar linter
npm run lint
```

### Scripts de Seed

```bash
# Crear usuarios demo y tareas de ejemplo
npm run seed

# Esto creará:
# - 1 profesor (profesor@demo.com)
# - 2 estudiantes (estudiante1@demo.com, estudiante2@demo.com)
# - 1 tarea de ejemplo
```

## 📡 API Endpoints

### Autenticación

| Método | Ruta | Descripción | Body | Rol Requerido |
|--------|------|-------------|------|---------------|
| POST | `/auth/register` | Registrar usuario | `{name, email, password, role}` | - |
| POST | `/auth/login` | Iniciar sesión | `{email, password}` | - |
| GET | `/auth/me` | Obtener usuario actual | - | Token |

### Tareas

| Método | Ruta | Descripción | Body | Rol Requerido |
|--------|------|-------------|------|---------------|
| GET | `/tasks` | Listar tareas | Query: `q`, `status` | Token |
| GET | `/tasks/:id` | Obtener tarea | - | Token |
| POST | `/tasks` | Crear tarea | `{title, description, dueDate}` | Profesor |
| PUT | `/tasks/:id` | Actualizar tarea | `{title, description, dueDate}` | Profesor (propietario) |
| DELETE | `/tasks/:id` | Eliminar tarea | - | Profesor (propietario) |

### Entregas

| Método | Ruta | Descripción | Body | Rol Requerido |
|--------|------|-------------|------|---------------|
| GET | `/submissions/mine` | Mis entregas | - | Estudiante |
| GET | `/tasks/:id/submissions` | Entregas de tarea | - | Profesor (propietario) |
| POST | `/tasks/:id/submissions` | Subir entrega | FormData: `file` | Estudiante |
| GET | `/submissions/:id` | Obtener entrega | - | Token |
| PUT | `/submissions/:id` | Actualizar entrega | `{grade, feedback}` | Profesor |
| DELETE | `/submissions/:id` | Eliminar entrega | - | Estudiante (propietario) |

### Usuarios

| Método | Ruta | Descripción | Body | Rol Requerido |
|--------|------|-------------|------|---------------|
| GET | `/users` | Listar usuarios | - | Profesor |

## 🗄️ Modelos de Datos

### User
```javascript
{
  _id: ObjectId,
  name: String (3-60 caracteres),
  email: String (único, formato email),
  password: String (hash bcrypt),
  role: String ('profesor' | 'estudiante'),
  createdAt: Date,
  updatedAt: Date
}
```

### Task
```javascript
{
  _id: ObjectId,
  title: String (requerido),
  description: String,
  dueDate: Date (requerido),
  createdBy: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

### Submission
```javascript
{
  _id: ObjectId,
  task: ObjectId (ref: Task),
  student: ObjectId (ref: User),
  fileName: String,
  filePath: String,
  fileSize: Number,
  mimeType: String,
  uploadedAt: Date,
  grade: Number (opcional),
  feedback: String (opcional),
  createdAt: Date,
  updatedAt: Date
}
```

## 🔐 Autenticación

### JWT Tokens
- **Algoritmo**: HS256
- **Expiración**: 2 horas
- **Header**: `Authorization: Bearer <token>`

### Flujo de Autenticación
1. **Registro/Login**: Usuario envía credenciales
2. **Validación**: Servidor valida datos
3. **Token**: Se genera JWT con información del usuario
4. **Respuesta**: Se devuelve token y datos del usuario
5. **Almacenamiento**: Cliente guarda token en localStorage
6. **Requests**: Cliente incluye token en header Authorization

### Middleware de Autenticación
```javascript
// Verificar token en cada request protegido
const verifyToken = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  // Validar y decodificar token
  // Agregar usuario a req.user
  next();
};
```

## 🛡️ Seguridad

### Medidas Implementadas

#### Autenticación y Autorización
- **JWT Tokens**: Autenticación stateless
- **Bcrypt**: Encriptación de contraseñas (10 salt rounds)
- **Role-based Access**: Control de acceso por roles
- **Ownership Validation**: Validación de propiedad de recursos

#### Validación de Datos
- **Express-validator**: Validación de entrada
- **Sanitización**: Limpieza de datos
- **Type Checking**: Validación de tipos
- **Length Limits**: Límites de longitud

#### Seguridad HTTP
- **Helmet**: Headers de seguridad
- **CORS**: Configuración de CORS
- **Rate Limiting**: Límite de requests (100/15min)
- **Morgan**: Logging de requests

#### Archivos
- **Multer**: Manejo seguro de uploads
- **File Validation**: Solo PDFs, máximo 10MB
- **Secure Filenames**: Nombres únicos y seguros
- **Path Sanitization**: Limpieza de rutas

### Headers de Seguridad
```javascript
// Helmet configuración
helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
})
```

## 📁 Estructura del Proyecto

```
backend/
├── src/
│   ├── config/
│   │   └── db.js              # Configuración MongoDB
│   ├── controllers/
│   │   ├── authController.js  # Controlador autenticación
│   │   ├── taskController.js  # Controlador tareas
│   │   ├── submissionController.js # Controlador entregas
│   │   └── userController.js  # Controlador usuarios
│   ├── middlewares/
│   │   ├── auth.js            # Middleware autenticación
│   │   ├── errorHandler.js    # Manejo de errores
│   │   └── upload.js          # Middleware uploads
│   ├── models/
│   │   ├── User.js            # Modelo Usuario
│   │   ├── Task.js            # Modelo Tarea
│   │   └── Submission.js      # Modelo Entrega
│   ├── routes/
│   │   ├── authRoutes.js      # Rutas autenticación
│   │   ├── taskRoutes.js      # Rutas tareas
│   │   ├── submissionRoutes.js # Rutas entregas
│   │   └── userRoutes.js      # Rutas usuarios
│   └── utils/
│       ├── errors.js          # Utilidades errores
│       └── seed.js            # Script datos demo
├── uploads/                   # Archivos subidos
│   └── .gitkeep              # Mantener directorio
├── .env.example              # Variables entorno ejemplo
├── .gitignore               # Archivos a ignorar
├── package.json             # Dependencias y scripts
└── server.js                # Punto entrada servidor
```

## 🧪 Testing

### Pruebas con cURL

#### Registro de Usuario
```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Juan Pérez",
    "email": "juan@demo.com",
    "password": "password123",
    "role": "estudiante"
  }'
```

#### Login
```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "profesor@demo.com",
    "password": "profesor123"
  }'
```

#### Crear Tarea (con token)
```bash
curl -X POST http://localhost:4000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <tu-token>" \
  -d '{
    "title": "Tarea de Matemáticas",
    "description": "Resolver ejercicios de álgebra",
    "dueDate": "2024-12-31T23:59:59.000Z"
  }'
```

#### Subir Archivo (con token)
```bash
curl -X POST http://localhost:4000/api/v1/tasks/<task-id>/submissions \
  -H "Authorization: Bearer <tu-token>" \
  -F "file=@/ruta/al/archivo.pdf"
```

### Pruebas con Thunder Client/Postman

1. **Importar Collection**: Usar los endpoints documentados
2. **Configurar Variables**: `baseUrl`, `token`
3. **Ejecutar Flujos**: Registro → Login → Operaciones

## 📊 Monitoreo y Logs

### Logging
- **Morgan**: Logs de requests HTTP
- **Console**: Logs de aplicación
- **Error Tracking**: Captura de errores

### Métricas
- **Response Time**: Tiempo de respuesta
- **Request Count**: Número de requests
- **Error Rate**: Tasa de errores
- **Memory Usage**: Uso de memoria

## 🚀 Deploy

### Variables de Entorno de Producción
```env
NODE_ENV=production
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/school-tasks
JWT_SECRET=secreto-super-seguro-produccion
PORT=4000
ALLOWED_ORIGIN=https://tu-dominio.com
```

### Comandos de Producción
```bash
# Instalar dependencias de producción
npm install --production

# Iniciar servidor
npm start

# O con PM2
pm2 start server.js --name "school-tasks-api"
```

## 🐛 Solución de Problemas

### Error: "Cannot connect to MongoDB"
```bash
# Verificar conexión a internet
ping google.com

# Verificar la URI de conexión
echo $MONGO_URI

# Probar conexión con mongosh (si está instalado)
mongosh "mongodb+srv://User:User123@cluster0.mvjgp8s.mongodb.net/school-tasks?retryWrites=true&w=majority&appName=Cluster0"
```

### Error: "JWT_SECRET not defined"
```bash
# Verificar variables de entorno
cat .env | grep JWT_SECRET

# Generar nuevo secreto
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Error: "Port already in use"
```bash
# Encontrar proceso usando el puerto
lsof -i :4000

# Terminar proceso
kill -9 <PID>
```

### Error: "CORS policy"
```bash
# Verificar ALLOWED_ORIGIN en .env
# Asegurar que coincida con la URL del frontend
```

## 📈 Performance

### Optimizaciones Implementadas
- **Connection Pooling**: Pool de conexiones MongoDB
- **Indexing**: Índices en campos frecuentemente consultados
- **Compression**: Compresión gzip
- **Caching**: Cache de respuestas estáticas

### Recomendaciones
- **MongoDB Atlas**: Para producción
- **Load Balancer**: Para alta disponibilidad
- **CDN**: Para archivos estáticos
- **Monitoring**: Herramientas como New Relic o DataDog

## 🔧 Configuración Avanzada

### MongoDB Indexes
```javascript
// Índices recomendados
db.users.createIndex({ email: 1 }, { unique: true });
db.tasks.createIndex({ createdBy: 1 });
db.submissions.createIndex({ task: 1 });
db.submissions.createIndex({ student: 1 });
```

### Rate Limiting
```javascript
// Configuración de rate limiting
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // máximo 100 requests por IP
});
```

## 🚀 Mejoras Implementadas

### Paginación Avanzada
- **Parámetros de Consulta**: `?page=1&limit=10` para control de paginación
- **Conteo Total**: Información completa de paginación en la respuesta
- **Performance**: Consultas optimizadas con `skip()` y `limit()`
- **Metadatos**: Información de página actual, total de páginas y límite

### Búsqueda Inteligente
- **Parámetro de Búsqueda**: `?q=termino` para buscar en título y descripción
- **Búsqueda Insensible**: Case-insensitive con expresiones regulares
- **Múltiples Campos**: Búsqueda simultánea en título y descripción
- **Optimización**: Índices de texto para búsquedas rápidas

### URLs de Archivos Automáticas
- **Virtual Getter**: Campo `fileUrl` calculado automáticamente
- **URLs Públicas**: Construcción automática de URLs de descarga
- **Configuración Flexible**: Base URL configurable por entorno
- **JSON Serialization**: Virtuals incluidos en respuestas JSON

### Características Técnicas
- **Índices Optimizados**: Índices para búsquedas y paginación
- **Consultas Eficientes**: Uso de `countDocuments()` para conteos
- **Manejo de Errores**: Validación robusta de parámetros de consulta
- **Escalabilidad**: Preparado para grandes volúmenes de datos

---

**Backend desarrollado con ❤️ usando Node.js y MongoDB**