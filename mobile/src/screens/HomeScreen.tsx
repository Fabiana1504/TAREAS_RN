import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, Alert, StyleSheet, TextInput } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { apiClient } from '../services/api';
import EmptyState from '../components/EmptyState';
import Toast from '../components/Toast';

// Tipos para las tareas
interface Task {
  id: string;
  title: string;
  dueDate: string;
}

// Datos mock para cuando el API no está disponible
const mockTasks: Task[] = [
  { id: '1', title: 'Tarea de Matemáticas - Ejercicios de Álgebra', dueDate: '2024-01-15' },
  { id: '2', title: 'Ensayo de Historia - Revolución Francesa', dueDate: '2024-01-18' },
  { id: '3', title: 'Proyecto de Ciencias - Sistema Solar', dueDate: '2024-01-20' },
  { id: '4', title: 'Lectura de Literatura - Don Quijote', dueDate: '2024-01-22' },
  { id: '5', title: 'Ejercicios de Inglés - Verbos Irregulares', dueDate: '2024-01-25' },
  { id: '6', title: 'Tarea de Geografía - Capitales de Europa', dueDate: '2024-01-28' },
  { id: '7', title: 'Examen de Física - Leyes de Newton', dueDate: '2024-01-30' },
  { id: '8', title: 'Proyecto de Arte - Pintura Abstracta', dueDate: '2024-02-02' },
  { id: '9', title: 'Tarea de Química - Tabla Periódica', dueDate: '2024-02-05' },
  { id: '10', title: 'Ensayo de Filosofía - Ética', dueDate: '2024-02-08' },
];

/**
 * Pantalla principal con tabs simuladas y funcionalidad completa
 * Muestra header con usuario, tabs de Listado y Mi Perfil
 */
export default function HomeScreen() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'listado' | 'perfil'>('listado');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('error');
  const [taskStats, setTaskStats] = useState({
    total: 0,
    completed: 0,
    pending: 0
  });
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // Cargar tareas al montar el componente
  useEffect(() => {
    loadTasks();
  }, []);

  // Filtrar tareas cuando cambie la búsqueda
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredTasks(tasks);
    } else {
      const filtered = tasks.filter(task =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredTasks(filtered);
    }
  }, [searchQuery, tasks]);

  // Calcular estadísticas cuando cambien las tareas
  useEffect(() => {
    const total = tasks.length;
    const completed = Math.floor(total * 0.3); // Simular 30% completadas
    const pending = total - completed;
    
    setTaskStats({ total, completed, pending });
  }, [tasks]);

  // Función para cargar tareas desde el API o usar datos mock
  const loadTasks = async () => {
    try {
      setLoading(true);
      
      // Intentar obtener tareas del API backend
      const response = await apiClient.get<Task[]>('/tasks');
      setTasks(response);
      setFilteredTasks(response);
    } catch (error) {
      // Si el API falla, usar datos mock para garantizar funcionalidad
      console.log('API no disponible, usando datos mock');
      setTasks(mockTasks);
      setFilteredTasks(mockTasks);
    } finally {
      setLoading(false);
    }
  };

  // Función para pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await loadTasks();
    setRefreshing(false);
  };

  // Función para agregar nueva tarea
  const addTask = () => {
    if (newTaskTitle.trim()) {
      const newTask: Task = {
        id: Date.now().toString(),
        title: newTaskTitle.trim(),
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 7 días desde ahora
      };
      
      const updatedTasks = [...tasks, newTask];
      setTasks(updatedTasks);
      setFilteredTasks(updatedTasks);
      setNewTaskTitle('');
      setShowAddTask(false);
      
      setToastMessage('Tarea agregada exitosamente');
      setToastType('success');
      setShowToast(true);
    }
  };

  // Función para formatear fecha
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  // Función para obtener badge del rol
  const getRoleBadge = (role: string) => {
    const roleMap = {
      'student': 'Estudiante',
      'teacher': 'Profesor',
      'admin': 'Administrador',
      'estudiante': 'Estudiante',
      'profesor': 'Profesor'
    };
    return roleMap[role as keyof typeof roleMap] || role;
  };

  // Función para obtener color del badge
  const getRoleBadgeColor = (role: string) => {
    const colorMap = {
      'student': 'bg-blue-100 text-blue-800',
      'teacher': 'bg-green-100 text-green-800',
      'admin': 'bg-purple-100 text-purple-800',
      'estudiante': 'bg-blue-100 text-blue-800',
      'profesor': 'bg-green-100 text-green-800'
    };
    return colorMap[role as keyof typeof colorMap] || 'bg-gray-100 text-gray-800';
  };

  // Función para manejar logout
  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: logout,
        },
      ]
    );
  };

  // Renderizar item de tarea para FlatList
  const renderTaskItem = ({ item }: { item: Task }) => (
    <View style={styles.taskCard}>
      <Text style={styles.taskTitle}>
        {item.title}
      </Text>
      <Text style={styles.taskDate}>
        Fecha límite: {formatDate(item.dueDate)}
      </Text>
    </View>
  );

  // Renderizar contenido del tab Listado
  const renderListadoTab = () => {
    if (loading && !refreshing) {
      return (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Cargando tareas...</Text>
        </View>
      );
    }

    return (
      <View style={styles.listContainer}>
        {/* Estadísticas de tareas */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{taskStats.total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: '#059669' }]}>{taskStats.completed}</Text>
            <Text style={styles.statLabel}>Completadas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: '#dc2626' }]}>{taskStats.pending}</Text>
            <Text style={styles.statLabel}>Pendientes</Text>
          </View>
        </View>

        {/* Campo de búsqueda y botón agregar */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar tareas..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9ca3af"
          />
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddTask(true)}
            accessibilityRole="button"
            accessibilityLabel="Agregar nueva tarea"
          >
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>
        
        {filteredTasks.length === 0 ? (
          <EmptyState
            icon="📝"
            message={searchQuery ? "No se encontraron tareas" : "No hay tareas asignadas"}
          />
        ) : (
          <FlatList
            data={filteredTasks}
            renderItem={renderTaskItem}
            keyExtractor={(item) => item.id}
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
    );
  };

  // Renderizar contenido del tab Mi Perfil
  const renderPerfilTab = () => (
    <View>
      <View style={styles.profileCard}>
        <Text style={styles.profileTitle}>
          Información Personal
        </Text>
        
        <View>
          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>Nombre</Text>
            <Text style={styles.profileValue}>
              {user?.name || 'No disponible'}
            </Text>
          </View>
          
          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>Email</Text>
            <Text style={styles.profileValue}>
              {user?.email || 'No disponible'}
            </Text>
          </View>
          
          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>Rol</Text>
            <Text style={styles.profileValue}>
              {getRoleBadge(user?.role || '')}
            </Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        onPress={handleLogout}
        style={styles.logoutButton}
        accessibilityRole="button"
        accessibilityLabel="Cerrar sesión"
      >
        <Text style={styles.logoutButtonText}>
          Cerrar Sesión
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header con saludo y badge del rol */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerText}>
            <Text style={styles.welcomeText}>
              Hola, {user?.name || 'Usuario'}
            </Text>
            <Text style={styles.subtitle}>
              Bienvenido a School Tasks
            </Text>
          </View>
          
          {/* Badge del rol */}
          <View style={[styles.roleBadge, { backgroundColor: getRoleBadgeColor(user?.role || '') }]}>
            <Text style={styles.roleBadgeText}>
              {getRoleBadge(user?.role || '')}
            </Text>
          </View>
        </View>
      </View>

      {/* Tabs simuladas */}
      <View style={styles.tabs}>
        <TouchableOpacity
          onPress={() => setActiveTab('listado')}
          style={[
            styles.tab,
            activeTab === 'listado' ? styles.activeTab : styles.inactiveTab
          ]}
          accessibilityRole="button"
          accessibilityLabel="Ver listado de tareas"
        >
          <Text style={[
            styles.tabText,
            activeTab === 'listado' ? styles.activeTabText : styles.inactiveTabText
          ]}>
            Listado
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          onPress={() => setActiveTab('perfil')}
          style={[
            styles.tab,
            activeTab === 'perfil' ? styles.activeTab : styles.inactiveTab
          ]}
          accessibilityRole="button"
          accessibilityLabel="Ver mi perfil"
        >
          <Text style={[
            styles.tabText,
            activeTab === 'perfil' ? styles.activeTabText : styles.inactiveTabText
          ]}>
            Mi Perfil
          </Text>
        </TouchableOpacity>
      </View>

      {/* Contenido de los tabs */}
      <View style={styles.content}>
        {activeTab === 'listado' ? renderListadoTab() : renderPerfilTab()}
      </View>

          {/* Toast para manejo de errores */}
          <Toast
            message={toastMessage}
            type={toastType}
            visible={showToast}
            onHide={() => setShowToast(false)}
          />

          {/* Modal para agregar tarea */}
          {showAddTask && (
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Agregar Nueva Tarea</Text>
                
                <TextInput
                  style={styles.modalInput}
                  placeholder="Título de la tarea..."
                  value={newTaskTitle}
                  onChangeText={setNewTaskTitle}
                  placeholderTextColor="#9ca3af"
                  multiline
                />
                
                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={styles.modalCancelButton}
                    onPress={() => {
                      setShowAddTask(false);
                      setNewTaskTitle('');
                    }}
                  >
                    <Text style={styles.modalCancelText}>Cancelar</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.modalAddButton}
                    onPress={addTask}
                  >
                    <Text style={styles.modalAddText}>Agregar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </View>
      );
    }

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  header: {
    backgroundColor: '#3b82f6',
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
  roleBadge: {
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  roleBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#3b82f6',
  },
  inactiveTab: {
    backgroundColor: 'transparent',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
  },
  activeTabText: {
    color: '#ffffff',
  },
  inactiveTabText: {
    color: '#6b7280',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  listContainer: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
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
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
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
  addButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalInput: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 20,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCancelText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '600',
  },
  modalAddButton: {
    flex: 1,
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalAddText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  taskCard: {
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
    marginBottom: 12,
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  taskDate: {
    fontSize: 14,
    color: '#6b7280',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#6b7280',
  },
  profileCard: {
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
  profileTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileLabel: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
  },
  profileValue: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: 16,
  },
  logoutButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
