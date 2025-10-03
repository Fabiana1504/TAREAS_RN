import { z } from 'zod';

/**
 * Esquemas de validación Zod para formularios de autenticación
 * En React Native usamos Zod para validación de tipos en lugar de validación DOM
 */

// Esquema de validación para login
// Define la estructura y validaciones para el formulario de inicio de sesión
export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

// Esquema de validación para registro
// Define la estructura completa para crear una nueva cuenta de usuario
export const registerSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  role: z.enum(['profesor', 'estudiante'], {
    required_error: 'Selecciona un rol',
  }),
});

/**
 * Tipos inferidos de los esquemas Zod
 * TypeScript infiere automáticamente los tipos desde los esquemas
 * Esto garantiza consistencia entre validación y tipos
 */
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;

/**
 * Utilidades para manejo de errores de formulario
 * En React Native no hay elementos DOM, usamos objetos de error de react-hook-form
 */
export const getFieldError = (errors: any, fieldName: string): string | undefined => {
  return errors[fieldName]?.message;
};

/**
 * Función para limpiar datos del formulario
 * Elimina espacios en blanco y normaliza datos antes del envío
 */
export const sanitizeFormData = (data: any) => {
  const sanitized: any = {};
  
  Object.keys(data).forEach(key => {
    if (typeof data[key] === 'string') {
      sanitized[key] = data[key].trim();
    } else {
      sanitized[key] = data[key];
    }
  });
  
  return sanitized;
};
