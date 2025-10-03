import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, StyleSheet } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../hooks/useAuth';
import { useNavigation } from '@react-navigation/native';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import LoadingOverlay from '../components/LoadingOverlay';
import Toast from '../components/Toast';
import { registerSchema, RegisterFormData } from '../utils/form';

/**
 * Pantalla de registro con selector de rol
 * Registra usuario y hace auto-login guardando token, luego navega al Home
 */
export default function RegisterScreen() {
  const { register, loading } = useAuth();
  const navigation = useNavigation();
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('error');
  
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'estudiante' as const,
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      // Llamar auth.register - automáticamente hace login y guarda token
      // Si el API no está disponible, usa simulación local para garantizar funcionalidad
      await register(data);
      // La navegación al Home se maneja automáticamente por el AuthContext
    } catch (error: any) {
      // Mostrar Toast de error si el registro falla
      setToastMessage(error.message || 'Error al crear cuenta');
      setToastType('error');
      setShowToast(true);
    }
  };

  const navigateToLogin = () => {
    navigation.navigate('Login' as never);
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>
              Crear Cuenta
            </Text>
            <Text style={styles.subtitle}>
              Regístrate para comenzar
            </Text>
          </View>

          {/* Formulario en card */}
          <View style={styles.card}>
            <FormInput
              name="name"
              control={control}
              label="Nombre completo"
              placeholder="Tu nombre completo"
              autoCapitalize="words"
              error={errors.name?.message}
            />

            <FormInput
              name="email"
              control={control}
              label="Email"
              placeholder="tu@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email?.message}
            />

            <FormInput
              name="password"
              control={control}
              label="Contraseña"
              placeholder="Tu contraseña"
              secureTextEntry
              error={errors.password?.message}
            />

            {/* Selector de rol */}
            <View style={styles.roleContainer}>
              <Text style={styles.roleLabel}>
                Rol
              </Text>
              <Controller
                control={control}
                name="role"
                render={({ field: { onChange, value } }) => (
                  <View style={styles.roleButtons}>
                    <TouchableOpacity
                      onPress={() => onChange('estudiante')}
                      style={[
                        styles.roleButton,
                        value === 'estudiante' ? styles.roleButtonSelected : styles.roleButtonUnselected
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel="Seleccionar rol estudiante"
                    >
                      <Text style={[
                        styles.roleButtonText,
                        value === 'estudiante' ? styles.roleButtonTextSelected : styles.roleButtonTextUnselected
                      ]}>
                        Estudiante
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => onChange('profesor')}
                      style={[
                        styles.roleButton,
                        value === 'profesor' ? styles.roleButtonSelected : styles.roleButtonUnselected
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel="Seleccionar rol profesor"
                    >
                      <Text style={[
                        styles.roleButtonText,
                        value === 'profesor' ? styles.roleButtonTextSelected : styles.roleButtonTextUnselected
                      ]}>
                        Profesor
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              />
              {errors.role && (
                <Text style={styles.error}>
                  {errors.role.message}
                </Text>
              )}
            </View>

            <PrimaryButton
              title="Crear Cuenta"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
            />
          </View>

          {/* Enlace a login */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              ¿Ya tienes cuenta?{' '}
              <TouchableOpacity onPress={navigateToLogin}>
                <Text style={styles.linkText}>
                  Inicia sesión aquí
                </Text>
              </TouchableOpacity>
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* LoadingOverlay se muestra durante el proceso de registro */}
      {loading && <LoadingOverlay />}

      {/* Toast para mostrar errores */}
      <Toast
        message={toastMessage}
        type={toastType}
        visible={showToast}
        onHide={() => setShowToast(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    color: '#6b7280',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 16,
    marginBottom: 16,
  },
  roleContainer: {
    marginBottom: 16,
  },
  roleLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  roleButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  roleButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  roleButtonSelected: {
    borderColor: '#3b82f6',
    backgroundColor: '#eff6ff',
  },
  roleButtonUnselected: {
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
  },
  roleButtonText: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  roleButtonTextSelected: {
    color: '#2563eb',
  },
  roleButtonTextUnselected: {
    color: '#374151',
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    color: '#6b7280',
  },
  linkText: {
    color: '#2563eb',
    fontWeight: '600',
  },
  error: {
    color: '#ef4444',
    fontSize: 14,
    marginTop: 4,
  },
});
