// Módulo para manejo de tareas con operaciones CRUD
import { api } from './api/ApiClient.js';
import { UIManager } from './ui.js';

// Interfaz para tarea
interface Task {
  _id: string;
  title: string;
  description: string;
  dueDate: string;
  createdBy: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  createdAt: string;
  updatedAt: string;
}

// Interfaz para respuesta de tareas con paginación
interface TasksResponse {
  tasks: Task[];
  pagination: {
    current: number;
    pages: number;
    total: number;
    limit: number;
  };
}

// Clase para manejar las tareas
export class TaskManager {
  private ui: UIManager;
  private currentUser: any;
  private tasks: Task[] = [];
  private submittedTaskIds: Set<string> = new Set();

  constructor() {
    this.ui = new UIManager();
    this.currentUser = this.getCurrentUser();
    console.log('📋 TaskManager inicializado con usuario:', this.currentUser?.email, this.currentUser?.role);
    this.initializeEventListeners();
  }

  // Obtener usuario actual del localStorage
  private getCurrentUser(): any {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  // Inicializar event listeners
  private initializeEventListeners(): void {
    // Botón para crear nueva tarea
    const createTaskBtn = document.getElementById('createTaskBtn');
    if (createTaskBtn) {
      createTaskBtn.addEventListener('click', this.showCreateTaskModal.bind(this));
    }

    // Botón para refrescar tareas
    const refreshTasksBtn = document.getElementById('refreshTasksBtn');
    if (refreshTasksBtn) {
      refreshTasksBtn.addEventListener('click', this.loadTasks.bind(this));
    }

    // Búsqueda de tareas
    const searchTasks = document.getElementById('searchTasks');
    if (searchTasks) {
      searchTasks.addEventListener('input', this.debounce(this.searchTasks.bind(this), 500));
    }

    // Filtro de estado
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
      statusFilter.addEventListener('change', this.loadTasks.bind(this));
    }

    // Modal de tarea
    const taskModal = document.getElementById('taskModal');
    const closeTaskModal = document.getElementById('closeTaskModal');
    const cancelTaskBtn = document.getElementById('cancelTaskBtn');
    const taskForm = document.getElementById('taskForm') as HTMLFormElement;

    if (closeTaskModal) {
      closeTaskModal.addEventListener('click', this.hideTaskModal.bind(this));
    }

    if (cancelTaskBtn) {
      cancelTaskBtn.addEventListener('click', this.hideTaskModal.bind(this));
    }

    if (taskForm) {
      taskForm.addEventListener('submit', this.handleTaskSubmit.bind(this));
    }

    // Cerrar modal al hacer clic fuera
    if (taskModal) {
      taskModal.addEventListener('click', (e) => {
        if (e.target === taskModal) {
          this.hideTaskModal();
        }
      });
    }
  }

  // Función debounce para búsqueda
  private debounce(func: Function, wait: number) {
    let timeout: NodeJS.Timeout;
    return function executedFunction(...args: any[]) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Cargar tareas desde el servidor
  public async loadTasks(): Promise<void> {
    try {
      // Obtener usuario actual del localStorage cada vez
      const currentUser = this.getCurrentUser();
      console.log('📋 Cargando tareas...');
      console.log('👤 Usuario actual:', currentUser?.email, currentUser?.role);
      console.log('🔑 Token disponible:', !!localStorage.getItem('token'));
      this.showLoading('tasks');
      
      const searchQuery = (document.getElementById('searchTasks') as HTMLInputElement)?.value || '';
      const statusFilter = (document.getElementById('statusFilter') as HTMLSelectElement)?.value || '';
      
      const params: any = {};
      if (searchQuery) params.q = searchQuery;
      if (statusFilter) params.status = statusFilter;

      console.log('📡 Enviando petición a /tasks con params:', params);
      const response = await api.get<TasksResponse>('/tasks', { params });
      
      console.log('📡 Respuesta de API:', response.data);
      console.log('📊 Número de tareas recibidas:', response.data?.tasks?.length || 0);
      
      if (response.data) {
        // Almacenar tareas en la propiedad de la clase
        this.tasks = response.data.tasks;
        
        // Cargar conteo de entregas para cada tarea si es profesor
        if (currentUser?.role === 'profesor') {
          await this.loadSubmissionCounts(response.data.tasks);
        }
        
        this.renderTasks(response.data.tasks);
        this.hideLoading('tasks');
      } else {
        console.log('❌ No hay datos en la respuesta');
        this.showEmptyState('tasks');
        this.hideLoading('tasks');
      }
    } catch (error) {
      console.error('❌ Error en loadTasks:', error);
      this.hideLoading('tasks');
      this.ui.showError(error instanceof Error ? error.message : 'Error al cargar las tareas');
      this.showEmptyState('tasks');
    }
  }

  // Buscar tareas
  private async searchTasks(): Promise<void> {
    await this.loadTasks();
  }

  // Cargar conteo de entregas para cada tarea (solo para profesores)
  private async loadSubmissionCounts(tasks: Task[]): Promise<void> {
    try {
      const submissionCounts = await Promise.all(
        tasks.map(async (task) => {
          try {
            const response = await api.get(`/tasks/${task._id}/submissions`);
            return { taskId: task._id, count: response.data?.length || 0 };
          } catch (error) {
            console.error(`Error al cargar entregas para tarea ${task._id}:`, error);
            return { taskId: task._id, count: 0 };
          }
        })
      );
      
      // Almacenar conteos en el objeto de tarea
      tasks.forEach(task => {
        const countData = submissionCounts.find(sc => sc.taskId === task._id);
        (task as any).submissionCount = countData?.count || 0;
      });
    } catch (error) {
      console.error('Error al cargar conteos de entregas:', error);
    }
  }

  // Crear nueva tarea
  public async createTask(taskData: {
    title: string;
    description: string;
    dueDate: string;
  }): Promise<Task> {
    const response = await api.post<Task>('/tasks', taskData);
    return response.data;
  }

  // Actualizar tarea existente
  public async updateTask(taskId: string, taskData: {
    title: string;
    description: string;
    dueDate: string;
  }): Promise<Task> {
    const response = await api.put<Task>(`/tasks/${taskId}`, taskData);
    return response.data;
  }

  // Eliminar tarea
  public async deleteTask(taskId: string): Promise<void> {
    await api.delete(`/tasks/${taskId}`);
  }

  // Renderizar lista de tareas en la tabla
  private renderTasks(tasks: Task[]): void {
    console.log('🎨 Renderizando tareas:', tasks.length, 'tareas');
    const tasksTable = document.getElementById('tasksTable');
    const tasksEmpty = document.getElementById('tasksEmpty');
    
    console.log('📋 Elementos DOM encontrados:', !!tasksTable, !!tasksEmpty);
    
    if (!tasksTable || !tasksEmpty) {
      console.log('❌ Elementos DOM no encontrados');
      return;
    }

    if (tasks.length === 0) {
      tasksTable.classList.add('hidden');
      tasksEmpty.classList.remove('hidden');
      return;
    }

    tasksTable.classList.remove('hidden');
    tasksEmpty.classList.add('hidden');

    const tableBody = tasksTable.querySelector('tbody') || this.createTableStructure(tasksTable);

    // Limpiar contenido existente
    tableBody.innerHTML = '';

    // Renderizar cada tarea
    tasks.forEach(task => {
      const row = this.createTaskRow(task);
      tableBody.appendChild(row);
    });

    // También renderizar en la tabla de estudiantes si es necesario
    this.renderStudentTasks(tasks);
  }

  // Renderizar tareas para estudiantes
  private renderStudentTasks(tasks: Task[]): void {
    const myTasksTable = document.getElementById('myTasksTable');
    const myTasksEmpty = document.getElementById('myTasksEmpty');
    
    if (!myTasksTable || !myTasksEmpty) return;

    if (tasks.length === 0) {
      myTasksTable.classList.add('hidden');
      myTasksEmpty.classList.remove('hidden');
      return;
    }

    myTasksTable.classList.remove('hidden');
    myTasksEmpty.classList.add('hidden');

    // Crear estructura de tabla para estudiantes si no existe
    let tableBody = myTasksTable.querySelector('tbody');
    if (!tableBody) {
      const table = document.createElement('table');
      table.className = 'min-w-full divide-y divide-gray-200';
      
      const thead = document.createElement('thead');
      thead.className = 'bg-gradient-to-r from-green-50 to-emerald-50';
      thead.innerHTML = `
        <tr>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Título</th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción</th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha de vencimiento</th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Profesor</th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
        </tr>
      `;
      
      tableBody = document.createElement('tbody');
      tableBody.className = 'bg-white divide-y divide-gray-200';
      
      table.appendChild(thead);
      table.appendChild(tableBody);
      myTasksTable.appendChild(table);
    }

    // Limpiar contenido existente
    tableBody.innerHTML = '';

    // Renderizar cada tarea para estudiantes
    tasks.forEach(task => {
      const row = this.createStudentTaskRow(task);
      tableBody.appendChild(row);
    });
  }

  // Crear estructura de tabla si no existe
  private createTableStructure(container: HTMLElement): HTMLTableSectionElement {
    const table = document.createElement('table');
    table.className = 'min-w-full divide-y divide-gray-200';
    
    const thead = document.createElement('thead');
    thead.className = 'bg-gray-50';
    thead.innerHTML = `
      <tr>
        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Título</th>
        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción</th>
        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha de vencimiento</th>
        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Creado por</th>
        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
      </tr>
    `;
    
    const tbody = document.createElement('tbody');
    tbody.className = 'bg-white divide-y divide-gray-200';
    
    table.appendChild(thead);
    table.appendChild(tbody);
    container.appendChild(table);
    
    return tbody;
  }

  // Crear fila de tarea
  private createTaskRow(task: Task): HTMLTableRowElement {
    const row = document.createElement('tr');
    row.className = 'hover:bg-gray-50';
    
    const dueDate = new Date(task.dueDate);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const taskDate = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
    
    // Determinar estado de la fecha
    let dateStatus = 'future';
    let dateBadge = '';
    
    if (taskDate < today) {
      dateStatus = 'overdue';
      dateBadge = '<span class="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Vencida</span>';
    } else if (taskDate.getTime() === today.getTime()) {
      dateStatus = 'today';
      dateBadge = '<span class="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Hoy</span>';
    } else {
      dateStatus = 'future';
      dateBadge = '<span class="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Futura</span>';
    }
    
    const dueDateFormatted = dueDate.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    // Obtener conteo de entregas si está disponible
    const submissionCount = (task as any).submissionCount || 0;
    const submissionCountBadge = this.currentUser?.role === 'profesor' 
      ? `<span class="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">${submissionCount} entregas</span>`
      : '';

    row.innerHTML = `
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="text-sm font-medium text-gray-900">${task.title}</div>
      </td>
      <td class="px-6 py-4">
        <div class="text-sm text-gray-600 max-w-xs truncate">${task.description}</div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="flex items-center">
          <span class="text-sm ${dateStatus === 'overdue' ? 'text-red-600' : dateStatus === 'today' ? 'text-yellow-600' : 'text-gray-600'}">
            ${dueDateFormatted}
          </span>
          ${dateBadge}
        </div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="text-sm text-gray-600">${task.createdBy.name}</div>
        ${submissionCountBadge}
      </td>
      <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <div class="flex space-x-2">
          ${this.currentUser?.role === 'profesor' && task.createdBy._id === this.currentUser.id ? `
            <button class="text-blue-600 hover:text-blue-900 edit-task" data-task-id="${task._id}">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
              </svg>
            </button>
            <button class="text-red-600 hover:text-red-900 delete-task" data-task-id="${task._id}">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
            </button>
          ` : ''}
          ${this.currentUser?.role === 'profesor' ? `
            <button class="text-green-600 hover:text-green-900 view-submissions" data-task-id="${task._id}">
              Ver Entregas
            </button>
          ` : ''}
        </div>
      </td>
    `;

    // Agregar event listeners a los botones
    this.attachTaskRowListeners(row, task);

    return row;
  }

  // Crear fila de tarea para estudiantes
  private createStudentTaskRow(task: Task): HTMLTableRowElement {
    const row = document.createElement('tr');
    row.className = 'hover:bg-gray-50';
    
    const dueDate = new Date(task.dueDate);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const taskDate = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
    
    // Determinar estado de la fecha
    let dateStatus = 'future';
    let dateBadge = '';
    
    if (taskDate < today) {
      dateStatus = 'overdue';
      dateBadge = '<span class="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Vencida</span>';
    } else if (taskDate.getTime() === today.getTime()) {
      dateStatus = 'today';
      dateBadge = '<span class="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Hoy</span>';
    } else {
      dateStatus = 'future';
      dateBadge = '<span class="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Futura</span>';
    }
    
    const dueDateFormatted = dueDate.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    // Verificar si la tarea tiene entregas
    let submissionStatus = 'Pendiente';
    let statusBadge = '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">Pendiente</span>';
    
    // Comprobar si esta tarea está en la lista de entregas del estudiante
    console.log(`🔍 Verificando tarea ${task._id} en createStudentTaskRow`);
    const isSubmitted = this.isTaskSubmitted(task._id);
    if (isSubmitted) {
      console.log(`✅ Tarea ${task._id} está entregada, mostrando como completada`);
      submissionStatus = 'Completada';
      statusBadge = '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Completada</span>';
    } else {
      console.log(`⚠️ Tarea ${task._id} NO está entregada, mostrando como pendiente`);
    }

    row.innerHTML = `
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="text-sm font-medium text-gray-900">${task.title}</div>
      </td>
      <td class="px-6 py-4">
        <div class="text-sm text-gray-600 max-w-xs truncate">${task.description}</div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="flex items-center">
          <span class="text-sm ${dateStatus === 'overdue' ? 'text-red-600' : dateStatus === 'today' ? 'text-yellow-600' : 'text-gray-600'}">
            ${dueDateFormatted}
          </span>
          ${dateBadge}
        </div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="text-sm text-gray-600">${task.createdBy.name}</div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        ${statusBadge}
      </td>
    `;

    return row;
  }

  // Adjuntar event listeners a los botones de la fila
  private attachTaskRowListeners(row: HTMLTableRowElement, task: Task): void {
    const editBtn = row.querySelector('.edit-task');
    const deleteBtn = row.querySelector('.delete-task');
    const viewSubmissionsBtn = row.querySelector('.view-submissions');

    if (editBtn) {
      editBtn.addEventListener('click', () => this.editTask(task));
    }

    if (deleteBtn) {
      deleteBtn.addEventListener('click', () => this.deleteTaskHandler(task._id));
    }

    if (viewSubmissionsBtn) {
      viewSubmissionsBtn.addEventListener('click', () => this.viewTaskSubmissions(task._id));
    }
  }

  // Mostrar modal para crear/editar tarea
  private showCreateTaskModal(): void {
    const modal = document.getElementById('taskModal');
    const title = document.getElementById('taskModalTitle');
    const form = document.getElementById('taskForm') as HTMLFormElement;
    const taskId = document.getElementById('taskId') as HTMLInputElement;

    if (modal && title && form && taskId) {
      title.textContent = 'Nueva Tarea';
      form.reset();
      taskId.value = '';
      modal.classList.remove('hidden');
    }
  }

  // Editar tarea existente
  private editTask(task: Task): void {
    const modal = document.getElementById('taskModal');
    const title = document.getElementById('taskModalTitle');
    const form = document.getElementById('taskForm') as HTMLFormElement;
    const taskId = document.getElementById('taskId') as HTMLInputElement;
    const taskTitle = document.getElementById('taskTitle') as HTMLInputElement;
    const taskDescription = document.getElementById('taskDescription') as HTMLTextAreaElement;
    const taskDueDate = document.getElementById('taskDueDate') as HTMLInputElement;

    if (modal && title && form && taskId && taskTitle && taskDescription && taskDueDate) {
      title.textContent = 'Editar Tarea';
      taskId.value = task._id;
      taskTitle.value = task.title;
      taskDescription.value = task.description;
      
      // Formatear fecha para input datetime-local
      const dueDate = new Date(task.dueDate);
      const localDateTime = new Date(dueDate.getTime() - dueDate.getTimezoneOffset() * 60000);
      taskDueDate.value = localDateTime.toISOString().slice(0, 16);
      
      modal.classList.remove('hidden');
    }
  }

  // Ocultar modal de tarea
  private hideTaskModal(): void {
    const modal = document.getElementById('taskModal');
    if (modal) {
      modal.classList.add('hidden');
    }
  }

  // Manejar envío del formulario de tarea
  private async handleTaskSubmit(event: Event): Promise<void> {
    event.preventDefault();
    
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    
    const taskId = formData.get('id') as string;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const dueDate = formData.get('dueDate') as string;

    console.log('📝 Datos del formulario:', { taskId, title, description, dueDate });

    if (!title || !description || !dueDate) {
      this.ui.showError('Por favor, completa todos los campos');
      return;
    }

    try {
      this.setLoading('saveTask', true);
      
      const taskData = {
        title,
        description,
        dueDate: new Date(dueDate).toISOString()
      };

      console.log('💾 Enviando datos de tarea:', taskData);

      if (taskId) {
        // Actualizar tarea existente
        console.log('🔄 Actualizando tarea existente...');
        await this.updateTask(taskId, taskData);
        this.ui.showSuccess('Tarea actualizada exitosamente');
      } else {
        // Crear nueva tarea
        console.log('✨ Creando nueva tarea...');
        const newTask = await this.createTask(taskData);
        console.log('✅ Tarea creada:', newTask);
        this.ui.showSuccess('Tarea creada exitosamente');
      }

      this.hideTaskModal();
      console.log('🔄 Recargando tareas...');
      await this.loadTasks();
      console.log('✅ Tareas recargadas');
    } catch (error) {
      console.error('❌ Error en handleTaskSubmit:', error);
      this.ui.showError(error instanceof Error ? error.message : 'Error al guardar la tarea');
    } finally {
      this.setLoading('saveTask', false);
    }
  }

  // Eliminar tarea (handler con confirmación)
  private async deleteTaskHandler(taskId: string): Promise<void> {
    if (!confirm('¿Estás seguro de que quieres eliminar esta tarea?')) {
      return;
    }

    try {
      await this.deleteTask(taskId);
      this.ui.showSuccess('Tarea eliminada exitosamente');
      await this.loadTasks();
    } catch (error) {
      this.ui.showError(error instanceof Error ? error.message : 'Error al eliminar la tarea');
    }
  }

  // Ver entregas de una tarea
  private async viewTaskSubmissions(taskId: string): Promise<void> {
    try {
      console.log('👀 Cargando entregas de tarea:', taskId);
      
      // Mostrar modal
      const modal = document.getElementById('submissionsModal');
      const modalTitle = document.getElementById('submissionsModalTitle');
      const modalContent = document.getElementById('submissionsModalContent');
      const modalLoading = document.getElementById('submissionsModalLoading');
      const modalTable = document.getElementById('submissionsModalTable');
      
      if (!modal || !modalTitle || !modalContent || !modalLoading || !modalTable) {
        console.error('❌ Elementos del modal no encontrados');
        return;
      }
      
      // Configurar modal
      modalTitle.textContent = 'Entregas de la Tarea';
      modal.classList.remove('hidden');
      modalTable.classList.add('hidden');
      modalLoading.classList.remove('hidden');
      
      // Cargar entregas
      const response = await api.get(`/tasks/${taskId}/submissions`);
      console.log('📡 Entregas cargadas:', response.data);
      
      // Renderizar entregas
      this.renderTaskSubmissions(response.data, modalTable);
      
      // Ocultar loading y mostrar tabla
      modalLoading.classList.add('hidden');
      modalTable.classList.remove('hidden');
      
    } catch (error) {
      console.error('❌ Error cargando entregas:', error);
      this.ui.showError('Error al cargar las entregas de la tarea');
      
      // Ocultar modal en caso de error
      const modal = document.getElementById('submissionsModal');
      if (modal) {
        modal.classList.add('hidden');
      }
    }
  }
  
  // Renderizar entregas de una tarea específica
  private renderTaskSubmissions(submissions: any[], tableElement: HTMLElement): void {
    console.log('🎨 Renderizando entregas:', submissions.length);
    
    if (submissions.length === 0) {
      tableElement.innerHTML = `
        <div class="text-center py-8 text-gray-500">
          <svg class="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
          </svg>
          <p class="text-lg font-medium">No hay entregas</p>
          <p class="text-sm">Los estudiantes aún no han entregado trabajos para esta tarea.</p>
        </div>
      `;
      return;
    }
    
    const tableHTML = `
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estudiante</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Archivo</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha de Entrega</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            ${submissions.map(submission => `
              <tr>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="flex-shrink-0 h-10 w-10">
                      <div class="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <span class="text-sm font-medium text-blue-600">
                          ${submission.student?.name?.charAt(0)?.toUpperCase() || 'E'}
                        </span>
                      </div>
                    </div>
                    <div class="ml-4">
                      <div class="text-sm font-medium text-gray-900">${submission.student?.name || 'Sin nombre'}</div>
                      <div class="text-sm text-gray-500">${submission.student?.email || 'Sin email'}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  ${submission.filePath ? `
                    <div class="flex items-center">
                      <svg class="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                      </svg>
                      <a href="/uploads/${submission.filePath}" target="_blank" class="text-blue-600 hover:text-blue-800 text-sm">
                        Ver PDF
                      </a>
                    </div>
                  ` : '<span class="text-gray-400 text-sm">Sin archivo</span>'}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  ${new Date(submission.submittedAt).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  ${submission.filePath ? `
                    <a href="/uploads/${submission.filePath}" target="_blank" 
                       class="text-blue-600 hover:text-blue-900 mr-3">
                      Descargar
                    </a>
                  ` : ''}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    
    tableElement.innerHTML = tableHTML;
  }

  // Mostrar estado de carga
  private showLoading(type: string): void {
    const loading = document.getElementById(`${type}Loading`);
    if (loading) {
      loading.classList.remove('hidden');
    }
  }

  // Ocultar estado de carga
  private hideLoading(type: string): void {
    const loading = document.getElementById(`${type}Loading`);
    if (loading) {
      loading.classList.add('hidden');
    }
  }

  // Mostrar estado vacío
  private showEmptyState(type: string): void {
    console.log('📭 Mostrando estado vacío para:', type);
    const empty = document.getElementById(`${type}Empty`);
    console.log('📭 Elemento encontrado:', !!empty);
    if (empty) {
      empty.classList.remove('hidden');
      console.log('📭 Estado vacío mostrado');
    }
  }

  // Establecer estado de carga para botones
  private setLoading(buttonType: string, loading: boolean): void {
    const button = document.getElementById(`${buttonType}Btn`) as HTMLButtonElement;
    const buttonText = document.getElementById(`${buttonType}BtnText`) as HTMLSpanElement;
    const spinner = document.getElementById(`${buttonType}Spinner`) as HTMLDivElement;

    if (button && buttonText && spinner) {
      button.disabled = loading;
      
      if (loading) {
        buttonText.classList.add('hidden');
        spinner.classList.remove('hidden');
      } else {
        buttonText.classList.remove('hidden');
        spinner.classList.add('hidden');
      }
    }
  }

  // Obtener tareas cargadas
  public getTasks(): Task[] {
    return this.tasks;
  }
  
  // Método para actualizar los IDs de tareas que tienen entregas
  public setSubmittedTaskIds(ids: string[]): void {
    this.submittedTaskIds = new Set(ids);
    console.log('🔄 Tareas entregadas actualizadas:', ids);
  }
  
  // Método para verificar si una tarea ya tiene entrega
  public isTaskSubmitted(taskId: string): boolean {
    // Convertir a string para asegurar que la comparación sea correcta
    const taskIdStr = String(taskId);
    
    // Comprobar manualmente con una iteración de los elementos del Set
    let found = false;
    this.submittedTaskIds.forEach(id => {
      if (String(id) === taskIdStr) {
        found = true;
      }
    });
    
    console.log(`🔍 Verificando si tarea ${taskIdStr} está entregada:`, found);
    return found;
  }
}