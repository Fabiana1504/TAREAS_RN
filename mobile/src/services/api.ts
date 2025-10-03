import axios, { AxiosInstance, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Configuración de la URL base de la API según la plataforma
// Android emulator usa 10.0.2.2, iOS simulator usa localhost, Web usa localhost
const getApiUrl = () => {
  // URLs hardcodeadas para evitar problemas con variables de entorno
  let url;
  if (Platform.OS === 'android') {
    url = 'http://10.0.2.2:4000/api/v1';  // Android emulator
  } else if (Platform.OS === 'ios') {
    url = 'http://localhost:4000/api/v1'; // iOS simulator
  } else {
    url = 'http://localhost:4000/api/v1'; // Web (default)
  }
  
  console.log('🌐 Platform.OS:', Platform.OS);
  console.log('🔗 API URL:', url);
  
  return url;
};

/**
 * Cliente HTTP configurado con interceptores para manejo de tokens
 * y respuestas de error consistentes
 */
class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: getApiUrl(),
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  /**
   * Configura interceptores para manejo automático de tokens y errores
   */
  private setupInterceptors() {
    // Interceptor de request - añade token de autenticación desde AsyncStorage
    this.client.interceptors.request.use(
      async (config) => {
        console.log('📤 Enviando request:', config.method?.toUpperCase(), config.url);
        const token = await AsyncStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Interceptor de response - maneja errores globales
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        console.log('📡 Respuesta recibida en interceptor:', response.status, response.data);
        // IMPORTANTE: Retornar la respuesta completa sin modificar
        return response;
      },
      async (error) => {
        // Si el token expiró, limpiar storage y redirigir a login
        if (error.response?.status === 401) {
          await AsyncStorage.removeItem('token');
          await AsyncStorage.removeItem('userData');
          // Aquí podrías emitir un evento para que el AuthContext maneje el logout
        }
        
        return Promise.reject(error);
      }
    );
  }

  /**
   * Método GET genérico
   */
  async get<T>(url: string, params?: any): Promise<AxiosResponse<T>> {
    console.log('🔍 ApiClient.get llamado con URL:', url);
    const response = await this.client.get<T>(url, { params });
    console.log('🔍 ApiClient.get respuesta completa:', response);
    return response;
  }

  /**
   * Método POST genérico
   */
  async post<T>(url: string, data?: any): Promise<AxiosResponse<T>> {
    console.log('🔍 ApiClient.post llamado con URL:', url);
    const response = await this.client.post<T>(url, data);
    console.log('🔍 ApiClient.post respuesta completa:', response);
    return response;
  }

  /**
   * Método PUT genérico
   */
  async put<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.put(url, data);
    return response.data;
  }

  /**
   * Método DELETE genérico
   */
  async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete(url);
    return response.data;
  }

  /**
   * Método para subir archivos
   */
  async upload<T>(url: string, formData: FormData): Promise<T> {
    const response = await this.client.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }
}

// Instancia singleton del cliente API
export const apiClient = new ApiClient();

// Tipos de respuesta comunes
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}
