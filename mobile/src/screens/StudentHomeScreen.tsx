import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, Alert, StyleSheet, TextInput } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { apiClient } from '../services/api';
import EmptyState from '../components/EmptyState';
import Toast from '../components/Toast';

// Tipos para las tareas
interface Task {
  _id: string;
  title: string;
  description: string;
  dueDate: string;
  createdAt: string;
  submitted?: boolean;
}

/**
 * Pantalla principal para estudiantes
 * Permite ver tareas asignadas y entregar trabajos
 */
export default function StudentHomeScreen() {
  const { user, logout } = useAuth();
  const navigation = useNavigation();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('error');

  useEffect(() => {
    loadTasks();
  }, []);

  // Recargar tareas cuando la pantalla recibe foco (ej: al regresar de SubmitTaskScreen)
  useFocusEffect(
    React.useCallback(() => {
      console.log('🔄 StudentHomeScreen recibió foco - recargando tareas...');
      loadTasks();
    }, [])
  );

  // Filtrar tareas cuando cambie la búsqueda
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredTasks(tasks || []);
    } else {
      const filtered = (tasks || []).filter(task =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredTasks(filtered);
    }
  }, [searchQuery, tasks]);

  // Cargar tareas desde el backend
  const loadTasks = async () => {
    try {
      setLoading(true);
      console.log('📡 Cargando tareas desde el backend...');
      const response = await apiClient.get('/tasks');
      
      console.log('📋 Respuesta completa del backend:', response.data);
      
      // El backend retorna { tasks: [...], pagination: {...} }
      const tasksData = response.data?.tasks || [];
      console.log(`✅ Cargadas ${tasksData.length} tareas`);
      
      setTasks(tasksData);
      setFilteredTasks(tasksData);
      
      setToastMessage(`Tareas cargadas: ${tasksData.length} encontradas`);
      setToastType('success');
      setShowToast(true);
    } catch (error: any) {
      console.error('❌ Error al cargar tareas:', error);
      
      // En caso de error, usar datos mock para que la app funcione
      const mockTasks: Task[] = [
        {
          _id: '1',
          title: 'Tarea de Matemáticas',
          description: 'Resolver ejercicios de álgebra',
          dueDate: '2024-01-15',
          createdAt: '2024-01-01',
          submitted: true
        },
        {
          _id: '2',
          title: 'Ensayo de Historia',
          description: 'Escribir ensayo sobre la Revolución Francesa',
          dueDate: '2024-01-20',
          createdAt: '2024-01-05',
          submitted: false
        }
      ];
      
      setTasks(mockTasks);
      setFilteredTasks(mockTasks);
      
      setToastMessage('Error al cargar tareas - usando datos de ejemplo');
      setToastType('error');
      setShowToast(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await loadTasks();
  };

  // Formatear fecha
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Verificar si la tarea está vencida
  const isTaskOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  // Función para manejar logout
  const handleLogout = () => {
    console.log('🔄 Iniciando proceso de logout...');
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
          onPress: () => console.log('❌ Logout cancelado por el usuario'),
        },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: async () => {
            console.log('✅ Usuario confirmó logout, ejecutando...');
            try {
              await logout();
              console.log('🎉 Logout completado exitosamente');
            } catch (error) {
              console.error('❌ Error durante logout:', error);
            }
          },
        },
      ]
    );
  };

  // Función de logout directo (sin confirmación)
  const handleDirectLogout = async () => {
    console.log('🚀 Logout directo iniciado...');
    try {
      await logout();
      console.log('🎉 Logout directo completado');
    } catch (error) {
      console.error('❌ Error en logout directo:', error);
    }
  };

  // Renderizar item de tarea
  const renderTaskItem = ({ item }: { item: Task }) => (
    <TouchableOpacity
      style={[
        styles.taskCard,
        isTaskOverdue(item.dueDate) && !item.submitted && styles.overdueTask
      ]}
      onPress={() => navigation.navigate('SubmitTask' as never, { taskId: item._id } as never)}
    >
      <View style={styles.taskHeader}>
        <Text style={styles.taskTitle}>{item.title}</Text>
        <View style={[
          styles.statusBadge,
          item.submitted ? styles.submittedBadge : styles.pendingBadge
        ]}>
          <Text style={styles.statusBadgeText}>
            {item.submitted ? 'Entregado' : 'Pendiente'}
          </Text>
        </View>
      </View>
      <Text style={styles.taskDescription} numberOfLines={2}>
        {item.description}
      </Text>
      <Text style={[
        styles.taskDate,
        isTaskOverdue(item.dueDate) && !item.submitted && styles.overdueDate
      ]}>
        Fecha límite: {formatDate(item.dueDate)}
      </Text>
      {isTaskOverdue(item.dueDate) && !item.submitted && (
        <Text style={styles.overdueWarning}>⚠️ Tarea vencida</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerText}>
            <Text style={styles.welcomeText}>
              {user?.name || 'Usuario'}
            </Text>
            <Text style={styles.subtitle}>
              {user?.email || 'usuario@email.com'}
            </Text>
            <Text style={styles.roleText}>
              Rol: {user?.role === 'estudiante' ? 'Estudiante' : user?.role || 'Usuario'}
            </Text>
          </View>
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.changeUserButton}
              onPress={handleLogout}
            >
              <Text style={styles.changeUserText}>Cambiar Usuario</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleDirectLogout}
            >
              <Text style={styles.logoutText}>Salir Directo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Estadísticas rápidas */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{tasks?.length || 0}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#059669' }]}>
            {tasks?.filter(t => t.submitted).length || 0}
          </Text>
          <Text style={styles.statLabel}>Entregadas</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#dc2626' }]}>
            {tasks?.filter(t => !t.submitted && isTaskOverdue(t.dueDate)).length || 0}
          </Text>
          <Text style={styles.statLabel}>Vencidas</Text>
        </View>
      </View>

      {/* Campo de búsqueda */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar tareas..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#9ca3af"
        />
      </View>

      {/* Lista de tareas */}
      <View style={styles.content}>
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Cargando tareas...</Text>
          </View>
        ) : (filteredTasks?.length || 0) === 0 ? (
          <EmptyState
            icon="📝"
            message={searchQuery ? "No se encontraron tareas" : "No hay tareas asignadas"}
          />
        ) : (
          <FlatList
            data={filteredTasks}
            renderItem={renderTaskItem}
            keyExtractor={(item) => item._id}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#3b82f6']}
                tintColor="#3b82f6"
              />
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>

      {/* Toast */}
      <Toast
        message={toastMessage}
        type={toastType}
        visible={showToast}
        onHide={() => setShowToast(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  header: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: 60,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
  },
  welcomeText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#ffffff',
    fontSize: 14,
    marginTop: 4,
    opacity: 0.9,
  },
  roleText: {
    color: '#ffffff',
    fontSize: 12,
    marginTop: 2,
    opacity: 0.8,
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  changeUserButton: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  changeUserText: {
    color: '#2196f3',
    fontSize: 14,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  logoutText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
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
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  searchInput: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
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
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  taskCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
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
  },
  overdueTask: {
    borderColor: '#dc2626',
    backgroundColor: '#fef2f2',
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  submittedBadge: {
    backgroundColor: '#059669',
  },
  pendingBadge: {
    backgroundColor: '#6b7280',
  },
  statusBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  taskDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  taskDate: {
    fontSize: 14,
    color: '#6b7280',
  },
  overdueDate: {
    color: '#dc2626',
    fontWeight: '600',
  },
  overdueWarning: {
    fontSize: 12,
    color: '#dc2626',
    fontWeight: '600',
    marginTop: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#6b7280',
  },
});
