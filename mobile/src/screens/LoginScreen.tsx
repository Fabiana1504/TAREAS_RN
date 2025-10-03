import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, StyleSheet } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../hooks/useAuth';
import { useNavigation } from '@react-navigation/native';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import LoadingOverlay from '../components/LoadingOverlay';
import Toast from '../components/Toast';
import { loginSchema, LoginFormData } from '../utils/form';

/**
 * Pantalla de inicio de sesión
 * Valida credenciales con Zod y maneja navegación automática al Home
 */
export default function LoginScreen() {
  const { login, loading } = useAuth();
  const navigation = useNavigation();
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('error');
  
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      // Llamar auth.login - en caso de éxito navega automáticamente al Home
      await login(data.email, data.password);
      // La navegación se maneja automáticamente por el AuthContext
    } catch (error: any) {
      // Mostrar Toast de error si el login falla
      setToastMessage(error.message || 'Error al iniciar sesión');
      setToastType('error');
      setShowToast(true);
    }
  };

  const navigateToRegister = () => {
    navigation.navigate('Register' as never);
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
          {/* Logo/Texto de bienvenida */}
          <View style={styles.header}>
            <Text style={styles.title}>
              School Tasks
            </Text>
            <Text style={styles.subtitle}>
              Inicia sesión en tu cuenta
            </Text>
          </View>

          {/* Formulario en card */}
          <View style={styles.card}>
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

            <PrimaryButton
              title="Ingresar"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
            />
          </View>

          {/* Enlace a registro */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              ¿No tienes cuenta?{' '}
              <TouchableOpacity onPress={navigateToRegister}>
                <Text style={styles.linkText}>
                  Crear cuenta
                </Text>
              </TouchableOpacity>
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* LoadingOverlay se muestra durante el proceso de login */}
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
});
