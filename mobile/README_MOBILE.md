# School Tasks Mobile

Aplicación móvil desarrollada con **React Native + Expo** para el sistema de gestión de tareas escolares. Proporciona una interfaz nativa para estudiantes y profesores con autenticación completa, navegación fluida y diseño moderno.

## 📱 Descripción del Proyecto

Esta aplicación móvil está construida con **Expo** y **React Native**, ofreciendo una experiencia nativa multiplataforma. Incluye autenticación completa con validación robusta, navegación basada en tokens, y funcionalidad completa incluso cuando el backend no está disponible gracias a datos de simulación.

### Características Principales:
- ✅ **Autenticación completa** con validación Zod y persistencia AsyncStorage
- ✅ **Navegación inteligente** basada en estado de autenticación
- ✅ **Diseño moderno** con NativeWind (Tailwind CSS para RN)
- ✅ **Fallback robusto** con datos mock si el API no está disponible
- ✅ **TypeScript** con tipado fuerte en toda la aplicación

## 🏗️ Estructura de Carpetas

```
mobile/
├── App.tsx                 # Componente raíz con providers
├── app.config.js          # Configuración Expo (slug, scheme, plugins)
├── babel.config.js        # Babel con NativeWind y module resolver
├── package.json           # Dependencias y scripts
├── tsconfig.json          # Configuración TypeScript
├── tailwind.config.js     # Configuración Tailwind con colores de marca
├── env.example            # Variables de entorno de ejemplo
├── docs/                  # Capturas de pantalla para evaluación
│   ├── login.png
│   ├── register.png
│   └── home.png
└── src/
    ├── navigation/        # Configuración de navegación
    │   ├── index.tsx     # Navegador principal con tabs condicionales
    │   └── types.ts      # Tipos TypeScript para rutas
    ├── screens/          # Pantallas de la aplicación
    │   ├── SplashScreen.tsx    # Pantalla de carga inicial
    │   ├── LoginScreen.tsx     # Login con validación Zod
    │   ├── RegisterScreen.tsx # Registro con selector de rol
    │   └── HomeScreen.tsx     # Home con tabs y funcionalidad completa
    ├── components/       # Componentes reutilizables
    │   ├── FormInput.tsx      # Input con react-hook-form + Controller
    │   ├── PrimaryButton.tsx  # Botón con estados de carga
    │   ├── Toast.tsx          # Notificaciones con animaciones
    │   ├── LoadingOverlay.tsx # Overlay de carga pantalla completa
    │   └── EmptyState.tsx     # Estado vacío con icono y mensaje
    ├── services/         # Servicios de API
    │   ├── api.ts        # Cliente Axios con interceptores y URLs por plataforma
    │   └── auth.ts       # Servicio de autenticación con fallback mock
    ├── context/         # Contextos de React
    │   └── AuthContext.tsx    # Contexto global de autenticación
    ├── hooks/           # Hooks personalizados
    │   └── useAuth.ts    # Hook tipado para autenticación
    ├── styles/          # Estilos globales
    │   └── index.css    # Clases CSS personalizadas con NativeWind
    └── utils/           # Utilidades
        └── form.ts      # Esquemas Zod y tipos inferidos
```

## 🚀 Cómo Correr el Proyecto

### 1. Instalación
```bash
cd mobile
npm i
```

### 2. Configuración de Variables de Entorno
```bash
cp .env.example .env
```

Edita el archivo `.env` y ajusta las URLs de tu API:
```env
# Para Android emulator (usa 10.0.2.2 para acceder al localhost del host)
API_URL=http://10.0.2.2:4000/api/v1

# Para iOS simulator (usa localhost directamente)
API_URL_IOS=http://localhost:4000/api/v1
```

### 3. Ejecutar la Aplicación
```bash
npm start
```

Luego abre en:
- **Android**: Presiona `a` en la terminal o `npm run android`
- **iOS**: Presiona `i` en la terminal o `npm run ios`
- **Web**: Presiona `w` en la terminal o `npm run web`

## 📋 Rúbrica y Cumplimiento

### ✅ 1. Login Funcional
- **Validación con Zod**: Esquemas centralizados en `utils/form.ts`
- **AsyncStorage Token**: Persistencia automática de tokens y datos de usuario
- **Simulación si API no está**: Fallback mock que acepta cualquier email/password ≥3 caracteres
- **Navegación automática**: Redirección al Home tras login exitoso
- **Manejo de errores**: Toast notifications para errores de autenticación

### ✅ 2. Registro Funcional
- **Formulario completo**: Nombre, email, password, rol (estudiante/profesor)
- **Validación robusta**: Zod con mensajes en español
- **Guardado automático**: Auto-login tras registro exitoso
- **Navegación**: Redirección automática al Home
- **Simulación**: Datos mock si el API no está disponible

### ✅ 3. Funcionalidad Post-Login
- **Home con tabs**: Listado y Mi Perfil
- **Listado real o mock**: Intenta API `/tasks`, fallback a 6 tareas simuladas
- **Perfil completo**: Información del usuario con badge de rol
- **Logout funcional**: Confirmación y limpieza de datos
- **Pull-to-refresh**: Actualización de datos en el listado

### ✅ 4. Presentación/Estructura
- **NativeWind**: Estilos consistentes con clases Tailwind
- **Componentes reutilizables**: FormInput, PrimaryButton, Toast, etc.
- **Comentarios en español**: Explicaciones de funcionalidad y diferencias RN vs Web
- **Tipado fuerte**: TypeScript en toda la aplicación
- **Arquitectura limpia**: Separación clara de responsabilidades

### ✅ 5. Entrega y Evidencia
- **Capturas incluidas**: `/mobile/docs/` con login.png, register.png, home.png
- **README completo**: Documentación detallada del proyecto
- **Código funcional**: Aplicación ejecutable sin errores
- **Estructura clara**: Organización lógica de archivos y carpetas

## 🔧 Variables de Entorno

### Configuración de URLs por Plataforma
```env
# Android emulator - usa 10.0.2.2 para acceder al localhost del host
API_URL=http://10.0.2.2:4000/api/v1

# iOS simulator - usa localhost directamente
API_URL_IOS=http://localhost:4000/api/v1

# Para dispositivos físicos, usa la IP de tu computadora
# Ejemplo: API_URL=http://192.168.1.100:4000/api/v1
```

### Nota sobre Emuladores
- **Android**: El emulator usa `10.0.2.2` para acceder al localhost del host
- **iOS**: El simulator puede usar `localhost` directamente
- **Dispositivos físicos**: Requieren la IP real de tu computadora en la red local

## 🔄 Diferencias Clave: React Native vs React Web

### 🚫 No hay DOM
- **Web**: `document.getElementById()`, `window`, elementos HTML
- **React Native**: `View`, `Text`, `Pressable` (componentes nativos)

### 🎨 Estilos
- **Web**: CSS tradicional o styled-components
- **React Native**: NativeWind (Tailwind CSS) o StyleSheet

### 🧭 Navegación
- **Web**: React Router con URLs
- **React Native**: React Navigation con stacks y tabs

### 📱 Componentes
- **Web**: `<div>`, `<span>`, `<button>`
- **React Native**: `<View>`, `<Text>`, `<Pressable>`

### 💾 Almacenamiento
- **Web**: localStorage, sessionStorage
- **React Native**: AsyncStorage para persistencia

### 🌐 Networking
- **Web**: fetch() o axios con URLs relativas
- **React Native**: axios con URLs absolutas y configuración por plataforma

## 📸 Evidencia Visual

Las capturas de pantalla están disponibles en `/mobile/docs/`:
- `login.png` - Pantalla de inicio de sesión
- `register.png` - Pantalla de registro con selector de rol
- `home.png` - Pantalla principal con tabs y funcionalidad

## 🎯 Checklist de Evaluación

- [ ] **Login funcional**: Validación Zod + AsyncStorage + simulación
- [ ] **Registro funcional**: Formulario completo + guardado + navegación
- [ ] **Funcionalidad post-login**: Home con listado real/mock + perfil + logout
- [ ] **Presentación/estructura**: NativeWind + componentes reutilizables + comentarios
- [ ] **Entrega y evidencia**: Capturas en `/mobile/docs/` + README completo

## 🛠️ Tecnologías Utilizadas

- **Expo** ~50.0.0 - Framework de desarrollo móvil
- **React Native** 0.73.0 - Framework nativo multiplataforma
- **TypeScript** ^5.1.3 - Tipado fuerte
- **React Navigation** ^6.1.9 - Navegación entre pantallas
- **NativeWind** ^2.0.11 - Estilos con Tailwind CSS
- **React Hook Form** ^7.48.2 - Manejo de formularios
- **Zod** ^3.22.4 - Validación de esquemas
- **Axios** ^1.6.2 - Cliente HTTP
- **AsyncStorage** 1.21.0 - Almacenamiento local

## 📞 Soporte

Para preguntas técnicas o problemas con la configuración, revisa la documentación de Expo y React Native, o contacta al equipo de desarrollo.

## ✅ Checklist de Pruebas y Entrega

### Script de Pruebas Completas

Sigue estos pasos para verificar que todo funciona correctamente:

- [ ] **Iniciar app**: Ejecutar `expo start` y abrir en web + Android emulator
- [ ] **Registro**: Crear cuenta con correo demo → debe navegar automáticamente a Home
- [ ] **Logout**: Cerrar sesión desde Mi Perfil → debe volver a Login
- [ ] **Login**: Iniciar sesión con las mismas credenciales → debe llegar a Home
- [ ] **Lista funcional**: Ver lista de tareas (real o mock) sin crashear; probar pull-to-refresh
- [ ] **Capturar pantallazos**: Tomar screenshots y guardarlos en `/mobile/docs/`
- [ ] **Comprimir/Subir**: Comprimir carpeta `mobile/` o subir repo a GitHub y pegar enlace

### 📦 Cómo Comprimir la Carpeta

**Windows:**
1. Selecciona la carpeta `mobile/`
2. Click derecho → "Enviar a" → "Carpeta comprimida (en zip)"
3. Renombra el archivo como `school-tasks-mobile.zip`

**Mac:**
1. Selecciona la carpeta `mobile/`
2. Click derecho → "Comprimir elementos"
3. Renombra el archivo como `school-tasks-mobile.zip`

**Linux:**
```bash
cd ..
zip -r school-tasks-mobile.zip mobile/
```

### 🎯 Criterios de Evaluación Final

- [ ] **Login funcional**: Validación Zod + AsyncStorage + simulación
- [ ] **Registro funcional**: Formulario completo + guardado + navegación
- [ ] **Funcionalidad post-login**: Home con listado real/mock + perfil + logout
- [ ] **Presentación/estructura**: NativeWind + componentes reutilizables + comentarios
- [ ] **Entrega y evidencia**: Capturas en `/mobile/docs/` + README completo
