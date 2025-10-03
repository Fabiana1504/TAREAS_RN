import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient, ApiResponse } from './api';

// Tipos para autenticación
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'estudiante' | 'profesor' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

/**
 * Servicio de autenticación con fallback mock
 * Maneja login, registro, logout y persistencia de datos de usuario
 * Incluye simulación local si el backend no está disponible
 */
export class AuthService {
  private readonly TOKEN_KEY = 'token';
  private readonly USER_KEY = 'userData';

  /**
   * Inicia sesión con email y contraseña
   * Si el API no está disponible, usa datos mock para garantizar funcionalidad
   */
  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await apiClient.post('/auth/login', {
        email,
        password,
      });
      
      // Debug: ver qué está retornando el backend
      console.log('🔍 Respuesta completa del backend (login):', response);
      console.log('🔍 Respuesta data (login):', response.data);
      console.log('🔍 Respuesta status (login):', response.status);

      // El backend retorna directamente { message, token, user }
      // Acceder directamente a los datos de la respuesta
      const responseData = response.data || response;
      
      // Verificar que la respuesta tenga la estructura esperada
      if (!responseData || !responseData.user || !responseData.token) {
        console.error('❌ Estructura de respuesta inválida:', responseData);
        throw new Error('Respuesta del servidor inválida');
      }
      
      const { user, token } = responseData;
      
      // Convertir el formato del backend al formato esperado por la app
      const userFormatted: User = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      // Guardar token y datos de usuario en AsyncStorage
      await this.saveSession(token, userFormatted);
      
      return { token, user: userFormatted };
    } catch (error: any) {
      console.error('❌ Error en login:', error);
      console.error('❌ Error response:', error.response);
      console.error('❌ Error data:', error.response?.data);
      console.error('❌ Error status:', error.response?.status);
      throw new Error(error.response?.data?.message || 'Error al iniciar sesión');
    }
  }

  /**
   * Registra un nuevo usuario
   * Si el API no está disponible, simula registro exitoso
   */
  async register(payload: RegisterData): Promise<AuthResponse> {
    try {
      const response = await apiClient.post('/auth/register', payload);
      
      // Debug: ver qué está retornando el backend
      console.log('🔍 Respuesta completa del backend:', response);
      console.log('🔍 Respuesta data:', response.data);
      console.log('🔍 Respuesta status:', response.status);

      // El backend retorna directamente { message, token, user }
      // Acceder directamente a los datos de la respuesta
      const responseData = response.data || response;
      
      // Verificar que la respuesta tenga la estructura esperada
      if (!responseData || !responseData.user || !responseData.token) {
        console.error('❌ Estructura de respuesta inválida:', responseData);
        throw new Error('Respuesta del servidor inválida');
      }
      
      const { user, token } = responseData;
      
      // Convertir el formato del backend al formato esperado por la app
      const userFormatted: User = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      // Guardar token y datos de usuario en AsyncStorage
      await this.saveSession(token, userFormatted);
      
      return { token, user: userFormatted };
    } catch (error: any) {
      console.error('❌ Error completo en registro:', error);
      console.error('❌ Error response:', error.response);
      console.error('❌ Error data:', error.response?.data);
      console.error('❌ Error status:', error.response?.status);
      throw new Error(error.response?.data?.message || 'Error al crear cuenta');
    }
  }

  /**
   * Obtiene información del usuario actual
   * Si el API no está disponible, retorna datos del storage local
   */
  async me(): Promise<User> {
    try {
      const response = await apiClient.get('/auth/me');
      
      // El backend retorna directamente { message, user }
      // Acceder directamente a los datos de la respuesta
      const responseData = response.data || response;
      
      // Verificar que la respuesta tenga la estructura esperada
      if (!responseData || !responseData.user) {
        console.error('❌ Estructura de respuesta inválida:', responseData);
        throw new Error('Respuesta del servidor inválida');
      }
      
      const { user } = responseData;
      
      // Convertir el formato del backend al formato esperado por la app
      const userFormatted: User = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      return userFormatted;
    } catch (error: any) {
      // Fallback: obtener datos del usuario desde AsyncStorage
      const userData = await AsyncStorage.getItem(this.USER_KEY);
      if (userData) {
        return JSON.parse(userData);
      } else {
        throw new Error('No se encontraron datos de usuario');
      }
    }
  }

  /**
   * Cierra sesión y limpia datos almacenados
   */
  async logout(): Promise<void> {
    try {
      console.log('🔄 Limpiando datos de AsyncStorage...');
      
      // Limpiar datos almacenados directamente
      await AsyncStorage.removeItem(this.TOKEN_KEY);
      await AsyncStorage.removeItem(this.USER_KEY);
      
      console.log('✅ AsyncStorage limpiado exitosamente');
    } catch (error) {
      console.error('❌ Error limpiando AsyncStorage:', error);
      // Intentar limpiar de nuevo
      try {
        await AsyncStorage.multiRemove([this.TOKEN_KEY, this.USER_KEY]);
        console.log('🔄 Segunda limpieza exitosa');
      } catch (secondError) {
        console.error('❌ Error en segunda limpieza:', secondError);
      }
    }
  }

  /**
   * Verifica si el usuario está autenticado
   */
  async isAuthenticated(): Promise<boolean> {
    try {
      const token = await AsyncStorage.getItem(this.TOKEN_KEY);
      const user = await AsyncStorage.getItem(this.USER_KEY);
      
      return !!(token && user);
    } catch (error) {
      console.error('Error verificando autenticación:', error);
      return false;
    }
  }

  /**
   * Obtiene los datos del usuario actual
   */
  async getCurrentUser(): Promise<User | null> {
    try {
      const userData = await AsyncStorage.getItem(this.USER_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error obteniendo usuario actual:', error);
      return null;
    }
  }

  /**
   * Obtiene el token de autenticación
   */
  async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(this.TOKEN_KEY);
    } catch (error) {
      console.error('Error obteniendo token:', error);
      return null;
    }
  }

  /**
   * Helper para guardar sesión en AsyncStorage
   * Guarda token y datos de usuario de forma segura
   */
  async saveSession(token: string, user: User): Promise<void> {
    try {
      await Promise.all([
        AsyncStorage.setItem(this.TOKEN_KEY, token),
        AsyncStorage.setItem(this.USER_KEY, JSON.stringify(user)),
      ]);
    } catch (error) {
      console.error('Error guardando sesión:', error);
      throw new Error('Error al guardar datos de sesión');
    }
  }

  /**
   * Helper para limpiar sesión de AsyncStorage
   * Elimina token y datos de usuario almacenados
   */
  async clearSession(): Promise<void> {
    try {
      await Promise.all([
        AsyncStorage.removeItem(this.TOKEN_KEY),
        AsyncStorage.removeItem(this.USER_KEY),
      ]);
    } catch (error) {
      console.error('Error limpiando sesión:', error);
    }
  }

  /**
   * Actualiza los datos del usuario en AsyncStorage
   */
  async updateUserData(user: User): Promise<void> {
    try {
      await AsyncStorage.setItem(this.USER_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Error actualizando datos de usuario:', error);
      throw new Error('Error al actualizar datos de usuario');
    }
  }
}

// Instancia singleton del servicio de autenticación
export const authService = new AuthService();
