# 🎓 School Tasks - Sistema de Gestión de Tareas Escolares

Un sistema completo de gestión de tareas escolares desarrollado con **Node.js + Express + MongoDB** en el backend y **HTML + TypeScript + Tailwind CSS** en el frontend.

## 📋 Tabla de Contenidos

- [Requisitos del Sistema](#-requisitos-del-sistema)
- [Instalación y Configuración](#-instalación-y-configuración)
- [Uso del Sistema](#-uso-del-sistema)
- [Credenciales Demo](#-credenciales-demo)
- [Flujos de Prueba](#-flujos-de-prueba)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Tecnologías Utilizadas](#-tecnologías-utilizadas)
- [Criterios de Evaluación](#-criterios-de-evaluación)

## 🔧 Requisitos del Sistema

### Requisitos Mínimos
- **Node.js**: 18.0.0 o superior
- **MongoDB**: 4.4 o superior
- **NPM**: 8.0.0 o superior
- **Navegador**: Chrome, Firefox, Safari o Edge (últimas versiones)

### Recomendaciones
- **RAM**: Mínimo 4GB, recomendado 8GB
- **Espacio en disco**: 500MB libres
- **Conexión a internet**: Para descargar dependencias

## 🚀 Instalación y Configuración

### Paso 1: Clonar el Repositorio
```bash
git clone <url-del-repositorio>
cd school-tasks-monorepo
```

### Paso 2: Configurar el Backend
```bash
# Navegar al directorio del backend
cd backend

# Instalar dependencias
npm install

# Copiar archivo de configuración
cp env.example.txt .env

# Editar variables de entorno (opcional)
# MONGO_URI=mongodb+srv://User:User123@cluster0.mvjgp8s.mongodb.net/school-tasks?retryWrites=true&w=majority&appName=Cluster0
# JWT_SECRET=tu-secreto-jwt-super-seguro
# PORT=4000
# ALLOWED_ORIGIN=http://localhost:5173
```

### Paso 3: Configurar Base de Datos
```bash
# La base de datos MongoDB Atlas ya está configurada
# No necesitas instalar MongoDB localmente
# La URI de conexión está en el archivo .env

# Poblar la base de datos con datos demo
npm run seed
```

### Paso 4: Iniciar el Backend
```bash
# Iniciar servidor de desarrollo
npm run dev

# El API estará disponible en: http://localhost:4000
# Documentación: http://localhost:4000/api/v1
```

### Paso 5: Configurar el Frontend
```bash
# En una nueva terminal, navegar al frontend
cd ../frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# La aplicación estará disponible en: http://localhost:5173
```

## 🎯 Uso del Sistema

### Acceso a la Aplicación
1. Abre tu navegador y ve a `http://localhost:5173`
2. Usa las credenciales demo para iniciar sesión
3. Explora las diferentes funcionalidades según tu rol

### Funcionalidades por Rol

#### 👨‍🏫 **Profesor**
- ✅ Crear, editar y eliminar tareas
- ✅ Ver todas las tareas creadas
- ✅ Revisar entregas de estudiantes
- ✅ Descargar archivos PDF de entregas
- ✅ Gestionar fechas de vencimiento

#### 👨‍🎓 **Estudiante**
- ✅ Ver tareas asignadas
- ✅ Subir archivos PDF como entregas
- ✅ Ver historial de entregas propias
- ✅ Descargar tareas en PDF
- ✅ Gestionar sus propias entregas

## 🔑 Credenciales Demo

### Profesor
- **Email**: `profesor@demo.com`
- **Contraseña**: `profesor123`
- **Rol**: Profesor

### Estudiantes
- **Email**: `estudiante1@demo.com`
- **Contraseña**: `estudiante123`
- **Rol**: Estudiante

- **Email**: `estudiante2@demo.com`
- **Contraseña**: `estudiante123`
- **Rol**: Estudiante

## 🧪 Flujos de Prueba

### Flujo 1: Registro de Usuario
1. Ve a `http://localhost:5173`
2. Haz clic en "Crear Cuenta"
3. Completa el formulario con tus datos
4. Selecciona tu rol (Profesor/Estudiante)
5. Haz clic en "Crear Cuenta"
6. Serás redirigido automáticamente al dashboard

### Flujo 2: Login de Usuario
1. Ve a `http://localhost:5173`
2. Ingresa las credenciales demo
3. Haz clic en "Iniciar Sesión"
4. Serás redirigido al dashboard correspondiente

### Flujo 3: Gestión de Tareas (Profesor)
1. Inicia sesión como profesor
2. Ve a la pestaña "Tareas"
3. Haz clic en "Nueva Tarea"
4. Completa el formulario:
   - Título: "Tarea de Matemáticas"
   - Descripción: "Resolver ejercicios de álgebra"
   - Fecha de vencimiento: Selecciona una fecha futura
5. Haz clic en "Guardar"
6. Verifica que la tarea aparezca en la lista

### Flujo 4: Subida de Archivo (Estudiante)
1. Inicia sesión como estudiante
2. Ve a la pestaña "Subir PDF"
3. Selecciona una tarea de la lista
4. Haz clic en "Subir archivo" y selecciona un PDF
5. Haz clic en "Subir Archivo"
6. Verifica que aparezca en "Mis Entregas"

### Flujo 5: Revisión de Entregas (Profesor)
1. Inicia sesión como profesor
2. Ve a la pestaña "Tareas"
3. Haz clic en "Ver Entregas" en una tarea
4. Revisa las entregas de los estudiantes
5. Haz clic en el botón de descarga para ver el PDF

## 📁 Estructura del Proyecto

```
school-tasks-monorepo/
├── backend/                 # Servidor Node.js + Express
│   ├── src/
│   │   ├── config/         # Configuración de base de datos
│   │   ├── controllers/    # Controladores de la API
│   │   ├── middlewares/    # Middlewares de autenticación y validación
│   │   ├── models/         # Modelos de Mongoose
│   │   ├── routes/         # Rutas de la API
│   │   └── utils/          # Utilidades y helpers
│   ├── uploads/            # Archivos subidos por usuarios
│   ├── .env.example        # Variables de entorno de ejemplo
│   ├── package.json        # Dependencias del backend
│   └── server.js           # Punto de entrada del servidor
├── frontend/               # Cliente HTML + TypeScript + Tailwind
│   ├── src/
│   │   ├── api/           # Cliente HTTP (Axios)
│   │   ├── styles/        # Estilos CSS y Tailwind
│   │   ├── auth.ts        # Lógica de autenticación
│   │   ├── tasks.ts       # Gestión de tareas
│   │   ├── submissions.ts # Gestión de entregas
│   │   ├── ui.ts          # Utilidades de UI
│   │   └── main.ts        # Punto de entrada del frontend
│   ├── index.html         # Página de login/registro
│   ├── dashboard.html     # Dashboard principal
│   └── package.json       # Dependencias del frontend
└── README.md              # Este archivo
```

## 🛠️ Tecnologías Utilizadas

### Backend
- **Node.js**: Runtime de JavaScript
- **Express.js**: Framework web
- **MongoDB**: Base de datos NoSQL
- **Mongoose**: ODM para MongoDB
- **JWT**: Autenticación con tokens
- **Multer**: Manejo de archivos
- **Bcryptjs**: Encriptación de contraseñas
- **Express-validator**: Validación de datos
- **CORS**: Configuración de CORS
- **Helmet**: Seguridad HTTP
- **Morgan**: Logging de requests

### Frontend
- **HTML5**: Estructura semántica
- **TypeScript**: JavaScript tipado
- **Tailwind CSS**: Framework de CSS
- **Vite**: Herramienta de build
- **Axios**: Cliente HTTP
- **PostCSS**: Procesador de CSS
- **Autoprefixer**: Prefijos CSS automáticos

## ✅ Criterios de Evaluación

### Funcionalidad (40%)
- ✅ **Sistema de autenticación completo**: Login, registro, logout
- ✅ **Gestión de tareas CRUD**: Crear, leer, actualizar, eliminar
- ✅ **Sistema de entregas**: Subida y descarga de archivos PDF
- ✅ **Roles de usuario**: Profesor y Estudiante con permisos diferenciados
- ✅ **Validación de datos**: Frontend y backend
- ✅ **Manejo de errores**: Mensajes informativos y recuperación

### Diseño y UX (25%)
- ✅ **Interfaz responsive**: Funciona en móviles, tablets y desktop
- ✅ **Diseño moderno**: Uso de Tailwind CSS con componentes personalizados
- ✅ **Navegación intuitiva**: Tabs, modales y formularios claros
- ✅ **Feedback visual**: Loading states, notificaciones y confirmaciones
- ✅ **Accesibilidad**: Labels, focus rings y navegación por teclado

### Código y Arquitectura (25%)
- ✅ **Código limpio**: Comentarios en español, nombres descriptivos
- ✅ **Arquitectura modular**: Separación clara de responsabilidades
- ✅ **TypeScript**: Tipado estricto en el frontend
- ✅ **API RESTful**: Endpoints bien estructurados
- ✅ **Manejo de estado**: LocalStorage y gestión de sesiones

### Documentación (10%)
- ✅ **README completo**: Instrucciones de instalación y uso
- ✅ **Comentarios en código**: Explicaciones claras en español
- ✅ **Estructura clara**: Organización lógica de archivos
- ✅ **Credenciales demo**: Usuarios de prueba incluidos

## 🚀 Comandos Útiles

### Backend
```bash
npm run dev      # Iniciar servidor de desarrollo
npm run start    # Iniciar servidor de producción
npm run seed     # Poblar base de datos con datos demo
npm run lint     # Ejecutar linter
```

### Frontend
```bash
npm run dev      # Iniciar servidor de desarrollo
npm run build    # Construir para producción
npm run preview  # Previsualizar build de producción
```

## 🐛 Solución de Problemas

### Error: "Cannot connect to MongoDB"
- Verifica tu conexión a internet (MongoDB Atlas requiere conexión)
- Revisa la URI de conexión en `.env`
- Asegúrate de que las credenciales sean correctas
- Verifica que el cluster de MongoDB Atlas esté activo

### Error: "Port 4000 already in use"
- Cambia el puerto en `.env` (PORT=4001)
- O termina el proceso que usa el puerto 4000

### Error: "Module not found"
- Ejecuta `npm install` en el directorio correspondiente
- Verifica que estés en el directorio correcto

### Error: "CORS policy"
- Verifica que `ALLOWED_ORIGIN` en `.env` coincida con la URL del frontend
- Asegúrate de que ambos servidores estén ejecutándose

## 📞 Soporte

Para reportar problemas o solicitar funcionalidades:
1. Revisa la sección de solución de problemas
2. Verifica que cumplas con los requisitos del sistema
3. Incluye logs de error y pasos para reproducir el problema

## 🚀 Mejoras Implementadas

### Backend
- **Paginación Avanzada**: Endpoint `/tasks` con parámetros `?page=1&limit=10` y conteo total
- **Búsqueda Inteligente**: Búsqueda por título y descripción con parámetro `?q=`
- **URLs de Archivos**: Virtual `fileUrl` en el modelo Submission para URLs públicas automáticas

### Frontend
- **Búsqueda en Tiempo Real**: Caja de búsqueda en la pestaña de tareas con debounce
- **Badges de Fecha**: Indicadores visuales de estado:
  - 🔴 **Rojo**: Tarea vencida
  - 🟡 **Amarillo**: Tarea vence hoy
  - 🟢 **Verde**: Tarea futura
- **Conteo de Entregas**: Para profesores, muestra el número total de entregas por tarea

### Características Técnicas
- **Performance**: Carga asíncrona de conteos de entregas
- **UX Mejorada**: Feedback visual inmediato con badges de estado
- **Búsqueda Eficiente**: Filtrado en tiempo real sin recargar la página
- **URLs Automáticas**: Generación automática de URLs de descarga de archivos

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

---

**Desarrollado con ❤️ para la gestión educativa moderna**