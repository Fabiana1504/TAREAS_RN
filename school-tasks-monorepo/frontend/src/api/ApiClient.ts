// Cliente API simplificado usando axios
import axios from 'axios';

// URL base de la API desde variables de entorno o por defecto
const API_BASE = (import.meta as any).env?.VITE_API_URL ?? 'http://localhost:4000/api/v1';

// Crear instancia de axios con configuración base
export const api = axios.create({ 
  baseURL: API_BASE,
  timeout: 10000, // 10 segundos de timeout
  headers: {
    'Content-Type': 'application/json',
  }
});

// Interceptor para agregar token de autorización automáticamente
api.interceptors.request.use(config => {
  // Obtener token del localStorage
  const token = localStorage.getItem('token');
  
  console.log('🌐 Enviando petición a:', config.url);
  console.log('🔑 Token disponible:', !!token);
  
  // Si existe token, agregarlo al header Authorization
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('✅ Token agregado al header');
  } else {
    console.log('❌ No hay token disponible');
  }
  
  return config;
});

// Interceptor para manejar respuestas y errores
api.interceptors.response.use(
  response => {
    // Retornar respuesta exitosa
    return response;
  },
  error => {
    // Si el token expiró o es inválido, redirigir al login
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/index.html';
    }
    
    // Retornar error para manejo en componentes
    return Promise.reject(error);
  }
);

// Función helper para obtener URL de archivos
export const getFileUrl = (filePath: string): string => {
  return `${API_BASE.replace('/api/v1', '')}${filePath}`;
};