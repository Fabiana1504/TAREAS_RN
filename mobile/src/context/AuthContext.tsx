import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService, User } from '../services/auth';

// Tipos para el contexto de autenticación
interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { name: string; email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
}

// Crear el contexto - en React Native usamos Context API en lugar de DOM
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Props para el provider
interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Provider del contexto de autenticación
 * Maneja el estado global de autenticación y carga datos desde AsyncStorage al montar
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  /**
   * Carga token y usuario desde AsyncStorage al montar el componente
   * Muestra SplashScreen hasta que los datos estén listos
   */
  useEffect(() => {
    const loadAuthData = async () => {
      try {
        setLoading(true);
        
        // Cargar token y usuario desde AsyncStorage
        const storedToken = await authService.getToken();
        const storedUser = await authService.getCurrentUser();
        
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(storedUser);
        } else {
          setToken(null);
          setUser(null);
        }
      } catch (error) {
        console.error('Error cargando datos de autenticación:', error);
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadAuthData();
  }, []);

  /**
   * Inicia sesión con email y contraseña
   */
  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      
      const response = await authService.login(email, password);
      setUser(response.user);
      setToken(response.token);
    } catch (error) {
      setUser(null);
      setToken(null);
      throw error; // Re-lanzar para que el componente pueda manejar el error
    } finally {
      setLoading(false);
    }
  };

  /**
   * Registra un nuevo usuario
   */
  const register = async (data: { name: string; email: string; password: string }) => {
    try {
      setLoading(true);
      
      const response = await authService.register(data);
      setUser(response.user);
      setToken(response.token);
    } catch (error) {
      setUser(null);
      setToken(null);
      throw error; // Re-lanzar para que el componente pueda manejar el error
    } finally {
      setLoading(false);
    }
  };

  /**
   * Cierra sesión
   */
  const logout = async () => {
    try {
      console.log('🔄 Iniciando logout en AuthContext...');
      
      // Limpiar estado local primero (más rápido)
      setUser(null);
      setToken(null);
      
      console.log('✅ Estado local limpiado');
      
      // Luego limpiar datos almacenados
      await authService.logout();
      
      console.log('🎉 Logout completado exitosamente');
    } catch (error) {
      console.error('❌ Error en logout:', error);
      // Asegurar que el estado esté limpio aunque haya error
      setUser(null);
      setToken(null);
      console.log('🔄 Estado forzado a limpiar');
    }
  };

  const value: AuthContextType = {
    user,
    token,
    loading,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook para usar el contexto de autenticación
 * Proporciona acceso a las funciones y estado de autenticación
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  
  return context;
}
