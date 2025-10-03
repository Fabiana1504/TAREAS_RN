import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User } from '../services/auth';

/**
 * Hook personalizado para autenticación con tipos fuertes
 * Retorna valores del contexto de autenticación con tipado estricto
 * En React Native no hay DOM, usamos Context API para estado global
 */
export function useAuth() {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  
  return context;
}

/**
 * Tipos inferidos del contexto de autenticación
 * Define la estructura exacta de los datos de usuario y funciones
 */
export interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { name: string; email: string; password: string; role?: string }) => Promise<void>;
  logout: () => Promise<void>;
}
