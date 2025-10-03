// Configuración principal de Expo para la aplicación móvil
// Define el nombre, slug, esquema y configuraciones específicas de la plataforma
export default {
  expo: {
    name: "School Tasks Mobile",
    slug: "school-mobile",
    version: "1.0.0",
    orientation: "portrait",
    userInterfaceStyle: "automatic",
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.schooltasks.mobile"
    },
    android: {
      package: "com.schooltasks.mobile"
    },
    web: {
      bundler: "metro"
    },
    plugins: []
  }
};
