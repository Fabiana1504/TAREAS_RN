# 🎨 Frontend - School Tasks

Frontend moderno desarrollado con **HTML5 + TypeScript + Tailwind CSS** y **Vite** como herramienta de build.

## 📋 Tabla de Contenidos

- [Requisitos](#-requisitos)
- [Instalación](#-instalación)
- [Desarrollo](#-desarrollo)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Componentes](#-componentes)
- [API Integration](#-api-integration)
- [Estilos y Diseño](#-estilos-y-diseño)
- [Build y Deploy](#-build-y-deploy)

## 🔧 Requisitos

- **Node.js**: 18.0.0 o superior
- **NPM**: 8.0.0 o superior
- **Navegador**: Chrome, Firefox, Safari o Edge (últimas versiones)

## 🚀 Instalación

```bash
# Navegar al directorio del frontend
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 🛠️ Desarrollo

### Comandos Disponibles

```bash
# Servidor de desarrollo con hot reload
npm run dev

# Construir para producción
npm run build

# Previsualizar build de producción
npm run preview

# Verificar tipos TypeScript
npx tsc --noEmit
```

### Variables de Entorno

Crea un archivo `.env` en el directorio `frontend/`:

```env
VITE_API_URL=http://localhost:4000/api/v1
```

## 📁 Estructura del Proyecto

```
frontend/
├── src/
│   ├── api/
│   │   └── ApiClient.ts          # Cliente HTTP con Axios
│   ├── styles/
│   │   └── main.css              # Estilos principales con Tailwind
│   ├── auth.ts                   # Gestión de autenticación
│   ├── tasks.ts                  # Gestión de tareas
│   ├── submissions.ts            # Gestión de entregas
│   ├── ui.ts                     # Utilidades de UI
│   └── main.ts                   # Punto de entrada principal
├── index.html                    # Página de login/registro
├── dashboard.html                # Dashboard principal
├── package.json                  # Dependencias y scripts
├── tsconfig.json                 # Configuración TypeScript
├── tailwind.config.js            # Configuración Tailwind CSS
├── vite.config.ts                # Configuración Vite
└── README_FRONTEND.md            # Este archivo
```

## 🧩 Componentes

### Páginas

#### `index.html` - Autenticación
- **Diseño**: Layout de dos columnas responsive
- **Funcionalidades**:
  - Formulario de login
  - Formulario de registro
  - Validación en tiempo real
  - Navegación entre formularios
  - Redirección automática al dashboard

#### `dashboard.html` - Aplicación Principal
- **Diseño**: Dashboard con navbar y sistema de tabs
- **Funcionalidades**:
  - Navegación por pestañas
  - Gestión de tareas
  - Gestión de entregas
  - Subida de archivos PDF
  - Modales para formularios

### Módulos TypeScript

#### `main.ts` - Punto de Entrada
```typescript
// Inicialización de la aplicación
// Route guard para autenticación
// Configuración de tabs del dashboard
// Carga de datos iniciales
```

#### `auth.ts` - Autenticación
```typescript
class AuthManager {
  // Manejo de formularios de login/registro
  // Validación de datos
  // Almacenamiento en localStorage
  // Redirección automática
  // Gestión de sesiones
}
```

#### `tasks.ts` - Gestión de Tareas
```typescript
class TaskManager {
  // CRUD de tareas
  // Renderizado de tablas
  // Modales de creación/edición
  // Filtros y búsqueda
  // Permisos por rol
}
```

#### `submissions.ts` - Gestión de Entregas
```typescript
class SubmissionManager {
  // Subida de archivos PDF
  // Descarga de archivos
  // Gestión de entregas por rol
  // Validación de archivos
  // Tablas de entregas
}
```

#### `ui.ts` - Utilidades de UI
```typescript
class UIManager {
  // Notificaciones toast
  // Modales
  // Spinners de carga
  // Estados vacíos
  // Helpers DOM
}
```

## 🔌 API Integration

### Cliente HTTP (`ApiClient.ts`)

```typescript
// Configuración base de Axios
const api = axios.create({
  baseURL: 'http://localhost:4000/api/v1',
  timeout: 10000
});

// Interceptors para autenticación y manejo de errores
api.interceptors.request.use(/* ... */);
api.interceptors.response.use(/* ... */);
```

### Endpoints Utilizados

#### Autenticación
- `POST /auth/login` - Iniciar sesión
- `POST /auth/register` - Registrar usuario
- `GET /auth/me` - Obtener usuario actual

#### Tareas
- `GET /tasks` - Listar tareas
- `POST /tasks` - Crear tarea
- `PUT /tasks/:id` - Actualizar tarea
- `DELETE /tasks/:id` - Eliminar tarea

#### Entregas
- `GET /submissions/mine` - Mis entregas
- `GET /tasks/:id/submissions` - Entregas de una tarea
- `POST /tasks/:id/submissions` - Subir entrega
- `DELETE /submissions/:id` - Eliminar entrega

## 🎨 Estilos y Diseño

### Tailwind CSS

#### Configuración Personalizada
```javascript
// tailwind.config.js
export default {
  content: ['./index.html', './dashboard.html', './src/**/*.{ts,html}'],
  theme: {
    extend: {
      colors: { /* Paleta personalizada */ },
      fontFamily: { /* Fuentes */ },
      boxShadow: { /* Sombras suaves */ },
      spacing: { /* Espaciado personalizado */ },
      borderRadius: { /* Bordes redondeados */ }
    }
  }
}
```

#### Clases de Componentes
```css
/* src/styles/main.css */
@layer components {
  .card { @apply bg-white/90 backdrop-blur rounded-2xl shadow-xl p-6 border border-slate-100; }
  .btn { @apply inline-flex items-center gap-2 rounded-2xl px-4 py-2 font-medium shadow hover:shadow-md transition; }
  .btn-primary { @apply btn bg-blue-600 text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-300; }
  .btn-outline { @apply btn border border-slate-300 bg-white hover:bg-slate-50; }
  .input { @apply w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300; }
  .table { @apply min-w-full text-sm; }
  .th { @apply text-left font-semibold text-slate-600 border-b; }
  .td { @apply border-b py-2; }
  .pill { @apply text-xs px-2 py-1 rounded-full bg-slate-100; }
}
```

### Características de Diseño

#### Responsive Design
- **Mobile First**: Diseño optimizado para móviles
- **Breakpoints**: sm, md, lg, xl, 2xl
- **Grid System**: CSS Grid y Flexbox
- **Typography**: Escala tipográfica responsive

#### Efectos Visuales
- **Glassmorphism**: Cards con backdrop-blur
- **Sombras Suaves**: Shadow-xl para profundidad
- **Transiciones**: Animaciones suaves en hover/focus
- **Gradientes**: Fondos con gradientes sutiles

#### Accesibilidad
- **Focus Rings**: Indicadores visuales de foco
- **Contraste**: Colores con contraste adecuado
- **Navegación por Teclado**: Soporte completo
- **Screen Readers**: Labels y ARIA attributes

## 🚀 Build y Deploy

### Construcción para Producción

```bash
# Construir aplicación
npm run build

# Los archivos se generan en dist/
# - index.html
# - assets/index-[hash].css
# - assets/index-[hash].js
```

### Configuración de Vite

```typescript
// vite.config.ts
export default defineConfig({
  plugins: [/* plugins */],
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['axios'],
          ui: ['./src/ui.ts']
        }
      }
    }
  }
})
```

### Variables de Entorno

```env
# .env
VITE_API_URL=http://localhost:4000/api/v1
VITE_APP_NAME=School Tasks
VITE_APP_VERSION=1.0.0
```

## 🧪 Testing

### Pruebas Manuales

#### Flujo de Autenticación
1. **Registro**: Completar formulario y verificar redirección
2. **Login**: Usar credenciales demo y verificar acceso
3. **Logout**: Cerrar sesión y verificar redirección

#### Flujo de Tareas (Profesor)
1. **Crear Tarea**: Formulario modal con validación
2. **Editar Tarea**: Modificar datos existentes
3. **Eliminar Tarea**: Confirmación y eliminación
4. **Ver Entregas**: Modal con lista de entregas

#### Flujo de Entregas (Estudiante)
1. **Subir Archivo**: Seleccionar tarea y archivo PDF
2. **Ver Mis Entregas**: Lista de entregas propias
3. **Descargar Archivo**: Descarga de PDFs
4. **Eliminar Entrega**: Confirmación y eliminación

### Validaciones

#### Frontend
- **Email**: Formato válido con regex
- **Contraseña**: Mínimo 6 caracteres
- **Archivos**: Solo PDF, máximo 10MB
- **Campos Requeridos**: Validación en tiempo real

#### UX
- **Loading States**: Spinners durante operaciones
- **Error Handling**: Mensajes de error claros
- **Success Feedback**: Confirmaciones de éxito
- **Empty States**: Mensajes cuando no hay datos

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

### Adaptaciones
- **Navbar**: Colapsa en móviles
- **Tabs**: Scroll horizontal en pantallas pequeñas
- **Modales**: Tamaño adaptativo
- **Tablas**: Scroll horizontal cuando es necesario

## 🔧 Configuración Avanzada

### TypeScript
```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

### PostCSS
```javascript
// postcss.config.js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  }
}
```

## 🐛 Solución de Problemas

### Error: "Cannot resolve module"
- Verifica que las dependencias estén instaladas
- Revisa las rutas de importación
- Ejecuta `npm install` nuevamente

### Error: "TypeScript compilation failed"
- Verifica la configuración de `tsconfig.json`
- Revisa los tipos de datos
- Ejecuta `npx tsc --noEmit` para ver errores

### Error: "Tailwind classes not working"
- Verifica la configuración de `tailwind.config.js`
- Asegúrate de que las clases estén en el content
- Revisa que el CSS se esté importando correctamente

### Error: "API connection failed"
- Verifica que el backend esté ejecutándose
- Revisa la URL en `ApiClient.ts`
- Comprueba la configuración de CORS

## 📈 Performance

### Optimizaciones Implementadas
- **Code Splitting**: Chunks separados para vendor y UI
- **Tree Shaking**: Eliminación de código no utilizado
- **Minification**: Código y CSS minificados
- **Gzip Compression**: Compresión automática
- **Lazy Loading**: Carga diferida de componentes

### Métricas
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1
- **Time to Interactive**: < 3.0s

## 🚀 Deploy

### Opciones de Deploy
1. **Vercel**: Deploy automático desde Git
2. **Netlify**: Deploy con drag & drop
3. **GitHub Pages**: Deploy desde GitHub Actions
4. **Servidor propio**: Upload de archivos dist/

### Configuración de Producción
```bash
# Construir para producción
npm run build

# Los archivos están listos en dist/
# Subir a tu servidor web preferido
```

## 🚀 Mejoras Implementadas

### Búsqueda en Tiempo Real
- **Caja de Búsqueda**: Input de búsqueda en la pestaña de tareas
- **Debounce**: Búsqueda optimizada con delay de 500ms
- **Filtrado Dinámico**: Resultados actualizados sin recargar la página

### Badges de Estado de Fecha
- **Tarea Vencida**: Badge rojo para tareas pasadas
- **Tarea de Hoy**: Badge amarillo para tareas que vencen hoy
- **Tarea Futura**: Badge verde para tareas futuras
- **Colores Intuitivos**: Sistema de colores universalmente entendible

### Conteo de Entregas
- **Para Profesores**: Muestra número total de entregas por tarea
- **Carga Asíncrona**: Conteos cargados en paralelo para mejor performance
- **Badge Informativo**: Indicador visual del número de entregas

### Características Técnicas
- **Performance Optimizada**: Carga paralela de datos adicionales
- **UX Mejorada**: Feedback visual inmediato
- **Responsive Design**: Badges y búsqueda funcionan en todos los dispositivos
- **Accesibilidad**: Badges con contraste adecuado y texto descriptivo

---

**Frontend desarrollado con ❤️ usando tecnologías modernas**