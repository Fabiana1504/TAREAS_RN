import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, StyleSheet, Alert, TextInput } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import { z } from 'zod';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import LoadingOverlay from '../components/LoadingOverlay';
import Toast from '../components/Toast';
import { apiClient } from '../services/api';

// Esquema de validación para crear tarea
const createTaskSchema = z.object({
  title: z.string().min(3, 'El título debe tener al menos 3 caracteres'),
  description: z.string().min(10, 'La descripción debe tener al menos 10 caracteres'),
  dueDate: z.string().min(1, 'La fecha de entrega es obligatoria'),
});

type CreateTaskFormData = z.infer<typeof createTaskSchema>;

/**
 * Pantalla para crear nuevas tareas (solo profesores)
 * Permite definir título, descripción y fecha de entrega
 */
export default function CreateTaskScreen() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('error');

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateTaskFormData>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: '',
      description: '',
      dueDate: '',
    },
  });

  const onSubmit = async (data: CreateTaskFormData) => {
    try {
      setLoading(true);
      
      // Crear la tarea en el backend
      const response = await apiClient.post('/tasks', {
        title: data.title,
        description: data.description,
        dueDate: data.dueDate,
      });

      console.log('✅ Tarea creada exitosamente:', response.data);
      
      // Mostrar mensaje de éxito
      setToastMessage('Tarea creada exitosamente');
      setToastType('success');
      setShowToast(true);
      
      // Limpiar formulario
      reset();
      
      // Navegar de vuelta después de un breve delay
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
      
    } catch (error: any) {
      console.error('❌ Error al crear tarea:', error);
      
      // Mostrar mensaje de error
      setToastMessage(error.response?.data?.message || 'Error al crear tarea');
      setToastType('error');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    navigation.goBack();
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
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={goBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Volver</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Crear Nueva Tarea</Text>
          <Text style={styles.subtitle}>Define los detalles de la tarea</Text>
        </View>

        {/* Formulario */}
        <View style={styles.form}>
          <FormInput
            name="title"
            control={control}
            label="Título de la tarea"
            placeholder="Ej: Tarea de Matemáticas"
            autoCapitalize="words"
            error={errors.title?.message}
          />

          <View style={styles.descriptionContainer}>
            <Text style={styles.label}>Descripción</Text>
            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, value } }) => (
                <View style={styles.textAreaContainer}>
                  <TextInput
                    style={styles.textArea}
                    placeholder="Describe los detalles de la tarea..."
                    value={value}
                    onChangeText={onChange}
                    multiline
                    numberOfLines={6}
                    textAlignVertical="top"
                  />
                </View>
              )}
            />
            {errors.description && (
              <Text style={styles.errorText}>{errors.description.message}</Text>
            )}
          </View>

          <FormInput
            name="dueDate"
            control={control}
            label="Fecha de entrega"
            placeholder="YYYY-MM-DD"
            error={errors.dueDate?.message}
          />

          <View style={styles.buttonContainer}>
            <PrimaryButton
              title="Crear Tarea"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
            />
          </View>
        </View>
      </ScrollView>

      {/* Loading Overlay */}
      {loading && <LoadingOverlay />}

      {/* Toast */}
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
  header: {
    backgroundColor: '#00796b',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#ffffff',
    opacity: 0.9,
  },
  form: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
  },
  descriptionContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textAreaContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  textArea: {
    padding: 16,
    fontSize: 16,
    color: '#374151',
    minHeight: 120,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 14,
    marginTop: 4,
  },
  buttonContainer: {
    marginTop: 30,
    marginBottom: 40,
  },
});
