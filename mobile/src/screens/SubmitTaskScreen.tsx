import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import { apiClient } from '../services/api';
import FileUpload from '../components/FileUpload';
import PrimaryButton from '../components/PrimaryButton';
import LoadingOverlay from '../components/LoadingOverlay';
import Toast from '../components/Toast';
import * as DocumentPicker from 'expo-document-picker';

// Tipos para la tarea
interface Task {
  _id: string;
  title: string;
  description: string;
  dueDate: string;
  createdAt: string;
}

interface RouteParams {
  taskId: string;
}

/**
 * Pantalla para que los estudiantes entreguen tareas
 * Permite adjuntar archivos PDF y enviar comentarios
 */
export default function SubmitTaskScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const { taskId } = route.params as RouteParams;
  
  const [task, setTask] = useState<Task | null>(null);
  const [selectedFile, setSelectedFile] = useState<DocumentPicker.DocumentResult | null>(null);
  const [comments, setComments] = useState('');
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('error');

  useEffect(() => {
    loadTask();
  }, [taskId]);

  const loadTask = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/tasks/${taskId}`);
      // El backend retorna { task: {...} } para una tarea individual
      setTask(response.data?.task || response.data);
    } catch (error: any) {
      console.error('Error cargando tarea:', error);
      setToastMessage('Error al cargar la tarea');
      setToastType('error');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelected = (file: DocumentPicker.DocumentResult) => {
    setSelectedFile(file);
  };

  const handleSubmit = async () => {
    if (!selectedFile || selectedFile.canceled || !selectedFile.assets) {
      Alert.alert('Error', 'Debes seleccionar un archivo PDF para entregar');
      return;
    }

    try {
      setLoading(true);
      
      // Crear FormData para enviar archivo
      const formData = new FormData();
      formData.append('file', {
        uri: selectedFile.assets[0].uri,
        type: 'application/pdf',
        name: selectedFile.assets[0].name,
      } as any);
      formData.append('comments', comments);
      formData.append('taskId', taskId);

      const response = await apiClient.post('/submissions', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setToastMessage('Tarea entregada exitosamente');
      setToastType('success');
      setShowToast(true);
      
      // Limpiar formulario
      setSelectedFile(null);
      setComments('');
      
      // Regresar a la pantalla anterior después de un breve delay
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
      
    } catch (error: any) {
      console.error('Error entregando tarea:', error);
      setToastMessage(error.response?.data?.message || 'Error al entregar la tarea');
      setToastType('error');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const isTaskOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  if (!task) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Cargando tarea...</Text>
      </View>
    );
  }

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
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>
            <Text style={styles.title}>
              Entregar Tarea
            </Text>
          </View>

          {/* Información de la tarea */}
          <View style={styles.taskCard}>
            <Text style={styles.taskTitle}>{task.title}</Text>
            <Text style={styles.taskDescription}>{task.description}</Text>
            <Text style={styles.taskDate}>
              Fecha límite: {formatDate(task.dueDate)}
            </Text>
            {isTaskOverdue(task.dueDate) && (
              <Text style={styles.overdueWarning}>⚠️ Esta tarea está vencida</Text>
            )}
          </View>

          {/* Formulario de entrega */}
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Detalles de la Entrega</Text>
            
            {/* Subida de archivo */}
            <FileUpload
              onFileSelected={handleFileSelected}
              disabled={loading}
            />

            {/* Comentarios opcionales */}
            <View style={styles.commentsContainer}>
              <Text style={styles.commentsLabel}>Comentarios (opcional)</Text>
              <View style={styles.textInputContainer}>
                <Text
                  style={styles.textInput}
                  multiline
                  numberOfLines={4}
                  placeholder="Agrega comentarios sobre tu entrega..."
                  value={comments}
                  onChangeText={setComments}
                />
              </View>
            </View>

            {/* Botón de entrega */}
            <PrimaryButton
              title="Entregar Tarea"
              onPress={handleSubmit}
              loading={loading}
            />
          </View>
        </View>
      </ScrollView>

      {loading && <LoadingOverlay />}

      <Toast
        message={toastMessage}
        type={toastType}
        visible={showToast}
        onHide={() => setShowToast(false)}
      />
    </KeyboardAvoidingView>
  );
}

const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return new Date(dateString).toLocaleDateString('es-ES', options);
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e3f2fd', // Color de fondo para estudiantes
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
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
  },
  backButton: {
    marginRight: 10,
    padding: 5,
  },
  backButtonText: {
    fontSize: 24,
    color: '#2196f3',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1976d2',
    flex: 1,
  },
  taskCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 5,
    borderLeftColor: '#2196f3',
  },
  taskTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  taskDescription: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 12,
    lineHeight: 24,
  },
  taskDate: {
    fontSize: 14,
    color: '#999999',
    fontStyle: 'italic',
  },
  overdueWarning: {
    fontSize: 14,
    color: '#dc2626',
    fontWeight: 'bold',
    marginTop: 8,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 20,
  },
  commentsContainer: {
    marginTop: 20,
  },
  commentsLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textInputContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    padding: 12,
  },
  textInput: {
    fontSize: 16,
    color: '#374151',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e3f2fd',
  },
  loadingText: {
    fontSize: 18,
    color: '#666666',
  },
});
