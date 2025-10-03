// Archivo principal de la aplicación
import './styles/main.css';
import './styles/student-dashboard.css';

// Importar módulos de la aplicación
import { AuthManager } from './auth';
import { TaskManager } from './tasks';
import { UIManager } from './ui';
import { apiGet } from './api';

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 Iniciando School Tasks App');
  
  // Crear instancias de los gestores
  const authManager = new AuthManager();
  const taskManager = new TaskManager();
  const uiManager = new UIManager();

  // Verificar autenticación y redirigir si es necesario
  console.log('📍 Ruta actual:', window.location.pathname);
  console.log('🔐 Usuario autenticado:', authManager.isAuthenticated());
  
  if (window.location.pathname.includes('dashboard.html')) {
    // Verificar si el usuario está autenticado
    if (!authManager.isAuthenticated()) {
      console.log('❌ Usuario no autenticado, redirigiendo al login');
      window.location.href = '/index.html';
      return;
    }
    
    console.log('✅ Usuario autenticado, inicializando dashboard');
    
    // Actualizar información del usuario en el navbar
    authManager.updateUserInfo();
    
    // Configurar interfaz según el rol del usuario
    configureInterfaceByRole();
    
    // Inicializar tabs del dashboard
    initializeDashboardTabs();
    
    // Cargar datos iniciales
    loadInitialData();
  } else if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
    // Si ya está autenticado, redirigir al dashboard
    if (authManager.isAuthenticated()) {
      console.log('✅ Usuario ya autenticado, redirigiendo al dashboard');
      window.location.href = '/dashboard.html';
      return;
    }
    
    console.log('📝 Inicializando página de login');
  } else {
    // Redirigir a login por defecto
    window.location.href = '/index.html';
  }

  // Función para cargar datos iniciales del dashboard
  async function loadInitialData() {
    try {
      console.log('📊 Cargando datos iniciales...');
      
      const user = authManager.getCurrentUser();
      if (!user) return;

      if (user.role === 'profesor') {
        // Cargar tareas para profesores
        await taskManager.loadTasks();
        // Los profesores no necesitan cargar "sus entregas" porque ellos revisan las entregas de estudiantes
      } else if (user.role === 'estudiante') {
        // Cargar tareas asignadas para estudiantes
        await loadStudentTasks();
        await loadStudentSubmissions();
        await loadTasksForStudentUpload();
      }
      
      console.log('✅ Datos iniciales cargados correctamente');
    } catch (error) {
      console.error('❌ Error al cargar datos iniciales:', error);
      uiManager.showError('Error al cargar los datos');
    }
  }

  // Función para cargar tareas de estudiantes
  async function loadStudentTasks() {
    try {
      console.log('📚 Cargando tareas para estudiante...');
      
      // Primero cargar las entregas del estudiante para saber cuáles están completadas
      const token = localStorage.getItem('token');
      const submissionsResponse = await apiGet('/submissions/mine', token || undefined);
      const submissions = submissionsResponse.submissions || [];
      
      // Extraer IDs de las tareas entregadas
      const submittedTaskIds = submissions.map((sub: any) => sub.task._id);
      console.log('🔑 IDs de tareas ya entregadas:', submittedTaskIds);
      
      // Actualizar el TaskManager con estos IDs
      taskManager.setSubmittedTaskIds(submittedTaskIds);
      
      // Cargar todas las tareas disponibles (las que publica el profesor)
      await taskManager.loadTasks();
      
      const myTasksTable = document.getElementById('myTasksTable');
      const myTasksEmpty = document.getElementById('myTasksEmpty');
      const myTasksLoading = document.getElementById('myTasksLoading');
      
      if (myTasksLoading) myTasksLoading.classList.add('hidden');
      
      // Mostrar la tabla de tareas si hay tareas disponibles
      const tasks = taskManager.getTasks();
      if (tasks && tasks.length > 0) {
        if (myTasksTable) myTasksTable.classList.remove('hidden');
        if (myTasksEmpty) myTasksEmpty.classList.add('hidden');
        
        // Actualizar contadores
        await updateStudentTaskCounters(tasks);
      } else {
        if (myTasksTable) myTasksTable.classList.add('hidden');
        if (myTasksEmpty) myTasksEmpty.classList.remove('hidden');
      }
    } catch (error) {
      console.error('❌ Error cargando tareas de estudiante:', error);
    }
  }

  // Función para actualizar contadores de tareas del estudiante
  async function updateStudentTaskCounters(tasks: any[]) {
    const pendingCount = document.getElementById('pendingCount');
    const submittedCount = document.getElementById('submittedCount');
    
    try {
      // Obtener las entregas del estudiante actual
      const token = localStorage.getItem('token');
      const response = await apiGet('/submissions/mine', token || undefined);
      const submissions = response.submissions || [];
      console.log('📊 Entregas del estudiante:', submissions.length);
      
      // Calcular tareas entregadas y pendientes
      const submittedTaskIds = submissions.map((sub: any) => sub.task._id);
      const submittedTaskIdsSet = new Set(submittedTaskIds);
      const pendingTasks = tasks.filter(task => !submittedTaskIdsSet.has(task._id));
      const submittedTasks = tasks.filter(task => submittedTaskIdsSet.has(task._id));
      
      // Actualizar la lista de tareas entregadas en el TaskManager
      console.log('📊 IDs de tareas entregadas:', submittedTaskIds);
      taskManager.setSubmittedTaskIds(submittedTaskIds);
      
      console.log('📈 Contadores - Pendientes:', pendingTasks.length, 'Entregadas:', submittedTasks.length);
      
      if (pendingCount) {
        pendingCount.textContent = pendingTasks.length.toString();
      }
      
      if (submittedCount) {
        submittedCount.textContent = submittedTasks.length.toString();
      }
    } catch (error) {
      console.error('❌ Error actualizando contadores:', error);
      // Fallback a valores por defecto
      if (pendingCount) pendingCount.textContent = tasks.length.toString();
      if (submittedCount) submittedCount.textContent = '0';
    }
  }

  // Función para cargar entregas de estudiantes
  async function loadStudentSubmissions() {
    try {
      console.log('📤 Cargando entregas de estudiante...');
      
      const mySubmissionsTable = document.getElementById('mySubmissionsTable');
      const mySubmissionsEmpty = document.getElementById('mySubmissionsEmpty');
      const mySubmissionsLoading = document.getElementById('mySubmissionsLoading');
      
      if (mySubmissionsLoading) mySubmissionsLoading.classList.remove('hidden');
      
      // Llamar a la API para obtener las entregas del estudiante
      const token = localStorage.getItem('token');
      const data = await apiGet('/submissions/mine', token || undefined);
      const submissions = data.submissions || [];
      
      console.log('✅ Entregas cargadas:', submissions.length);
      
      if (mySubmissionsLoading) mySubmissionsLoading.classList.add('hidden');
      
      if (submissions.length > 0) {
        if (mySubmissionsTable) mySubmissionsTable.classList.remove('hidden');
        if (mySubmissionsEmpty) mySubmissionsEmpty.classList.add('hidden');
        
        // Renderizar entregas
        renderStudentSubmissions(submissions);
        
        // Actualizar contadores
        updateSubmissionCounters(submissions);
      } else {
        if (mySubmissionsTable) mySubmissionsTable.classList.add('hidden');
        if (mySubmissionsEmpty) mySubmissionsEmpty.classList.remove('hidden');
      }
    } catch (error) {
      console.error('❌ Error cargando entregas de estudiante:', error);
      const mySubmissionsLoading = document.getElementById('mySubmissionsLoading');
      const mySubmissionsTable = document.getElementById('mySubmissionsTable');
      const mySubmissionsEmpty = document.getElementById('mySubmissionsEmpty');
      
      if (mySubmissionsLoading) mySubmissionsLoading.classList.add('hidden');
      if (mySubmissionsTable) mySubmissionsTable.classList.add('hidden');
      if (mySubmissionsEmpty) mySubmissionsEmpty.classList.remove('hidden');
    }
  }

  // Función para renderizar entregas del estudiante
  function renderStudentSubmissions(submissions: any[]) {
    const mySubmissionsTable = document.getElementById('mySubmissionsTable');
    if (!mySubmissionsTable) return;

    // Crear estructura de tabla si no existe
    let tableBody = mySubmissionsTable.querySelector('tbody');
    if (!tableBody) {
      const table = document.createElement('table');
      table.className = 'min-w-full divide-y divide-gray-200';
      
      const thead = document.createElement('thead');
      thead.className = 'bg-gradient-to-r from-green-50 to-emerald-50';
      thead.innerHTML = `
        <tr>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tarea</th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Archivo</th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha de entrega</th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Calificación</th>
        </tr>
      `;
      
      tableBody = document.createElement('tbody');
      tableBody.className = 'bg-white divide-y divide-gray-200';
      
      table.appendChild(thead);
      table.appendChild(tableBody);
      mySubmissionsTable.appendChild(table);
    }

    // Limpiar contenido existente
    tableBody.innerHTML = '';

    // Renderizar cada entrega
    submissions.forEach(submission => {
      const row = createStudentSubmissionRow(submission);
      tableBody.appendChild(row);
    });
  }

  // Función para crear fila de entrega del estudiante
  function createStudentSubmissionRow(submission: any): HTMLTableRowElement {
    const row = document.createElement('tr');
    row.className = 'hover:bg-gray-50';
    
    const uploadedAt = new Date(submission.uploadedAt);
    const uploadedAtFormatted = uploadedAt.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    // Estado de la entrega
    let statusBadge = '';
    if (submission.grade !== null && submission.grade !== undefined) {
      statusBadge = '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Calificada</span>';
    } else {
      statusBadge = '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Pendiente</span>';
    }

    // Calificación
    const gradeDisplay = submission.grade !== null && submission.grade !== undefined 
      ? `${submission.grade}/100` 
      : 'Sin calificar';

    row.innerHTML = `
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="text-sm font-medium text-gray-900">${submission.task.title}</div>
        <div class="text-sm text-gray-500">${submission.task.description.substring(0, 50)}...</div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="text-sm text-gray-900">${submission.fileName}</div>
        <div class="text-sm text-gray-500">${(submission.fileSize / 1024).toFixed(1)} KB</div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="text-sm text-gray-600">${uploadedAtFormatted}</div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        ${statusBadge}
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="text-sm text-gray-900">${gradeDisplay}</div>
      </td>
    `;

    return row;
  }

  // Función para actualizar contadores de entregas
  function updateSubmissionCounters(submissions: any[]) {
    const totalSubmissions = document.getElementById('totalSubmissions');
    const onTimeSubmissions = document.getElementById('onTimeSubmissions');
    const pendingSubmissions = document.getElementById('pendingSubmissions');
    
    if (totalSubmissions) {
      totalSubmissions.textContent = submissions.length.toString();
    }
    
    if (onTimeSubmissions) {
      // Contar entregas a tiempo (por ahora todas se consideran a tiempo)
      onTimeSubmissions.textContent = submissions.length.toString();
    }
    
    if (pendingSubmissions) {
      // Contar entregas pendientes de calificación
      const pending = submissions.filter(s => s.grade === null || s.grade === undefined).length;
      pendingSubmissions.textContent = pending.toString();
    }
  }

  // Función para cargar tareas para el selector de subida de estudiantes
  async function loadTasksForStudentUpload() {
    try {
      console.log('📋 Cargando tareas para selector de subida...');
      const taskSelect = document.getElementById('taskSelectUpload') as HTMLSelectElement;
      if (taskSelect) {
        // Limpiar opciones existentes
        taskSelect.innerHTML = '<option value="">Selecciona una tarea para entregar</option>';
        
        // Obtener las tareas cargadas
        const tasks = taskManager.getTasks();
        if (tasks && tasks.length > 0) {
          // Filtrar solo tareas pendientes (que no tengan entregas)
          const pendingTasks = tasks.filter(task => !taskManager.isTaskSubmitted(task._id));
          
          if (pendingTasks.length > 0) {
            pendingTasks.forEach(task => {
              const option = document.createElement('option');
              option.value = task._id;
              option.textContent = `${task.title} - ${(task as any).subject || 'Sin materia'}`;
              taskSelect.appendChild(option);
            });
            console.log(`✅ Cargadas ${pendingTasks.length} tareas pendientes en el selector`);
          } else {
            const option = document.createElement('option');
            option.value = "";
            option.textContent = "¡Todas las tareas han sido entregadas!";
            option.disabled = true;
            taskSelect.appendChild(option);
            console.log('✅ No hay tareas pendientes para entregar');
          }
        } else {
          console.log('⚠️ No hay tareas disponibles para el selector');
        }
      }
    } catch (error) {
      console.error('❌ Error cargando tareas para selector:', error);
    }
  }

  // Función para configurar la interfaz según el rol del usuario
  function configureInterfaceByRole() {
    const user = authManager.getCurrentUser();
    if (!user) return;

    console.log('🎨 Configurando interfaz para rol:', user.role);

    // Elementos de la interfaz
    const professorTabs = document.getElementById('professorTabs');
    const studentTabs = document.getElementById('studentTabs');
    const welcomeMessage = document.getElementById('welcomeMessage');
    const createTaskBtn = document.getElementById('createTaskBtn');
    
    // Contenidos de profesores
    const tasksContent = document.getElementById('tasksContent');
    const submissionsContent = document.getElementById('submissionsContent');
    
    // Contenidos de estudiantes
    const myTasksContent = document.getElementById('myTasksContent');
    const mySubmissionsContent = document.getElementById('mySubmissionsContent');
    const uploadContent = document.getElementById('uploadContent');

    if (user.role === 'profesor') {
      console.log('👨‍🏫 Configurando interfaz de profesor');
      
      // Mostrar tabs de profesor
      if (professorTabs) professorTabs.classList.remove('hidden');
      if (studentTabs) studentTabs.classList.add('hidden');
      
      // Mostrar contenido de profesor
      if (tasksContent) tasksContent.classList.remove('hidden');
      if (submissionsContent) submissionsContent.classList.add('hidden');
      if (myTasksContent) myTasksContent.classList.add('hidden');
      if (mySubmissionsContent) mySubmissionsContent.classList.add('hidden');
      if (uploadContent) uploadContent.classList.add('hidden');
      
      // Configurar mensaje y botón
      if (welcomeMessage) welcomeMessage.textContent = 'Panel de Profesor - Gestiona tus tareas y revisa entregas';
      if (createTaskBtn) createTaskBtn.classList.remove('hidden');
      
    } else if (user.role === 'estudiante') {
      console.log('👨‍🎓 Configurando interfaz de estudiante');
      
      // Mostrar tabs de estudiante
      if (professorTabs) professorTabs.classList.add('hidden');
      if (studentTabs) studentTabs.classList.remove('hidden');
      
      // Mostrar contenido de estudiante
      if (tasksContent) tasksContent.classList.add('hidden');
      if (submissionsContent) submissionsContent.classList.add('hidden');
      if (myTasksContent) myTasksContent.classList.remove('hidden');
      if (mySubmissionsContent) mySubmissionsContent.classList.add('hidden');
      if (uploadContent) uploadContent.classList.add('hidden');
      
      // Configurar mensaje y botón
      if (welcomeMessage) welcomeMessage.textContent = 'Panel de Estudiante - Revisa tus tareas y entrega trabajos';
      if (createTaskBtn) createTaskBtn.classList.add('hidden');
    }
  }

  // Función para inicializar las tabs del dashboard
  function initializeDashboardTabs() {
    console.log('🔧 Inicializando tabs del dashboard');
    
    const user = authManager.getCurrentUser();
    if (!user) return;

    if (user.role === 'profesor') {
      initializeProfessorTabs();
    } else if (user.role === 'estudiante') {
      initializeStudentTabs();
    }
  }

  // Función para inicializar tabs de profesores
  function initializeProfessorTabs() {
    console.log('👨‍🏫 Inicializando tabs de profesor');
    
    // Tab de tareas
    const tasksTab = document.getElementById('tasksTab');
    if (tasksTab) {
      tasksTab.addEventListener('click', () => {
        showTabContent('tasksContent');
        hideOtherTabContents(['submissionsContent']);
      });
    }

    // Tab de entregas
    const submissionsTab = document.getElementById('submissionsTab');
    if (submissionsTab) {
      submissionsTab.addEventListener('click', () => {
        showTabContent('submissionsContent');
        hideOtherTabContents(['tasksContent']);
        // Cargar tareas para el selector de entregas
        loadTasksForProfessorSubmissions();
      });
    }

    // Selector de tareas para entregas
    const taskSelect = document.getElementById('taskSelect') as HTMLSelectElement;
    if (taskSelect) {
      taskSelect.addEventListener('change', () => {
        const taskId = taskSelect.value;
        if (taskId) {
          loadTaskSubmissions(taskId);
        } else {
          showEmptySubmissions();
        }
      });
    }
  }

  // Función para cargar tareas para el selector de entregas de profesores
  async function loadTasksForProfessorSubmissions() {
    try {
      console.log('📋 Cargando tareas para selector de entregas...');
      const response = await fetch('http://localhost:4000/api/v1/tasks', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        const tasks = data.tasks || [];
        
        const taskSelect = document.getElementById('taskSelect') as HTMLSelectElement;
        if (taskSelect) {
          taskSelect.innerHTML = '<option value="">Selecciona una tarea para ver sus entregas</option>';
          
          tasks.forEach((task: any) => {
            const option = document.createElement('option');
            option.value = task._id;
            option.textContent = task.title;
            taskSelect.appendChild(option);
          });
        }
      }
    } catch (error) {
      console.error('❌ Error cargando tareas para selector:', error);
    }
  }

  // Función para cargar entregas de una tarea específica
  async function loadTaskSubmissions(taskId: string) {
    try {
      console.log('📤 Cargando entregas para tarea:', taskId);
      
      const submissionsTable = document.getElementById('submissionsTable');
      const submissionsEmpty = document.getElementById('submissionsEmpty');
      const submissionsLoading = document.getElementById('submissionsLoading');
      
      if (submissionsLoading) submissionsLoading.classList.remove('hidden');
      
      const response = await fetch(`http://localhost:4000/api/v1/tasks/${taskId}/submissions`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        const submissions = data.submissions || [];
        
        console.log('✅ Entregas cargadas:', submissions.length);
        console.log('📋 Datos recibidos:', data);
        
        if (submissionsLoading) submissionsLoading.classList.add('hidden');
        
        if (submissions.length > 0) {
          console.log('📊 Mostrando tabla de entregas');
          if (submissionsTable) submissionsTable.classList.remove('hidden');
          if (submissionsEmpty) submissionsEmpty.classList.add('hidden');
          
          // Renderizar entregas
          renderProfessorSubmissions(submissions);
        } else {
          console.log('📭 No hay entregas, mostrando estado vacío');
          if (submissionsTable) submissionsTable.classList.add('hidden');
          if (submissionsEmpty) submissionsEmpty.classList.remove('hidden');
        }
      } else {
        console.error('❌ Error cargando entregas:', response.status);
        if (submissionsLoading) submissionsLoading.classList.add('hidden');
        showEmptySubmissions();
      }
    } catch (error) {
      console.error('❌ Error cargando entregas:', error);
      showEmptySubmissions();
    }
  }

  // Función para renderizar entregas para profesores
  function renderProfessorSubmissions(submissions: any[]) {
    const submissionsTable = document.getElementById('submissionsTable');
    if (!submissionsTable) return;

    // Crear estructura de tabla si no existe
    let tableBody = submissionsTable.querySelector('tbody');
    if (!tableBody) {
      const table = document.createElement('table');
      table.className = 'min-w-full divide-y divide-gray-200';
      
      const thead = document.createElement('thead');
      thead.className = 'bg-gradient-to-r from-blue-50 to-indigo-50';
      thead.innerHTML = `
        <tr>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estudiante</th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Archivo</th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha de entrega</th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tamaño</th>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
        </tr>
      `;
      
      tableBody = document.createElement('tbody');
      tableBody.className = 'bg-white divide-y divide-gray-200';
      
      table.appendChild(thead);
      table.appendChild(tableBody);
      submissionsTable.appendChild(table);
    }

    // Limpiar contenido existente
    tableBody.innerHTML = '';

    // Renderizar cada entrega
    submissions.forEach(submission => {
      const row = createProfessorSubmissionRow(submission);
      tableBody.appendChild(row);
    });
  }

  // Función para crear fila de entrega para profesores
  function createProfessorSubmissionRow(submission: any): HTMLTableRowElement {
    const row = document.createElement('tr');
    row.className = 'hover:bg-gray-50';
    
    const uploadedAt = new Date(submission.uploadedAt);
    const uploadedAtFormatted = uploadedAt.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const fileSize = (submission.fileSize / 1024 / 1024).toFixed(2);

    row.innerHTML = `
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="text-sm font-medium text-gray-900">${submission.student.name}</div>
        <div class="text-sm text-gray-500">${submission.student.email}</div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="text-sm text-gray-900">${submission.fileName}</div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="text-sm text-gray-600">${uploadedAtFormatted}</div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="text-sm text-gray-600">${fileSize} MB</div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <div class="flex space-x-2">
          <button class="text-blue-600 hover:text-blue-900 download-submission" data-submission-id="${submission._id}" title="Descargar archivo">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
          </button>
          <button class="text-green-600 hover:text-green-900 grade-submission" data-submission-id="${submission._id}" title="Calificar">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
            </svg>
          </button>
        </div>
      </td>
    `;

    // Agregar event listeners
    const downloadBtn = row.querySelector('.download-submission');
    const gradeBtn = row.querySelector('.grade-submission');

    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => downloadSubmission(submission));
    }

    if (gradeBtn) {
      gradeBtn.addEventListener('click', () => showGradeModal(submission));
    }

    return row;
  }

  // Función para descargar archivo de entrega
  async function downloadSubmission(submission: any) {
    try {
      console.log('📥 Descargando archivo:', submission.fileName);
      
      // Crear enlace de descarga
      const link = document.createElement('a');
      link.href = `/uploads/${submission.fileName}`;
      link.download = submission.fileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
    } catch (error) {
      console.error('❌ Error descargando archivo:', error);
      alert('Error al descargar el archivo');
    }
  }

  // Función para mostrar modal de calificación
  function showGradeModal(submission: any) {
    console.log('📝 Mostrando modal de calificación para:', submission._id);
    // Por ahora solo mostramos un alert, se puede implementar un modal más adelante
    alert(`Funcionalidad de calificación para ${submission.student.name} - ${submission.fileName}`);
  }

  // Función para mostrar estado vacío de entregas
  function showEmptySubmissions() {
    const submissionsTable = document.getElementById('submissionsTable');
    const submissionsEmpty = document.getElementById('submissionsEmpty');
    const submissionsLoading = document.getElementById('submissionsLoading');
    
    if (submissionsLoading) submissionsLoading.classList.add('hidden');
    if (submissionsTable) submissionsTable.classList.add('hidden');
    if (submissionsEmpty) submissionsEmpty.classList.remove('hidden');
  }

  // Funciones auxiliares para tabs
  function showTabContent(contentId: string) {
    const content = document.getElementById(contentId);
    if (content) {
      content.classList.remove('hidden');
    }
  }

  function hideOtherTabContents(contentIds: string[]) {
    contentIds.forEach(id => {
      const content = document.getElementById(id);
      if (content) {
        content.classList.add('hidden');
      }
    });
  }


  // Función para inicializar tabs de estudiantes
  function initializeStudentTabs() {
    const tabs = ['myTasksTab', 'mySubmissionsTab', 'uploadTab'];
    const contents = ['myTasksContent', 'mySubmissionsContent', 'uploadContent'];





    tabs.forEach((tabId, index) => {
      const tab = document.getElementById(tabId);
      const content = document.getElementById(contents[index]);

      if (tab && content) {
        tab.addEventListener('click', () => {
          console.log(`🔄 Cambiando a tab: ${tabId}`);
          
          // Remover clases activas de todas las tabs
          tabs.forEach(t => {
            const tabEl = document.getElementById(t);
            if (tabEl) {
              tabEl.classList.remove('bg-white', 'text-green-600', 'shadow-lg');
              tabEl.classList.add('text-gray-600', 'hover:text-green-600', 'hover:bg-white/50');
            }
          });

          // Ocultar todos los contenidos
          contents.forEach(c => {
            const contentEl = document.getElementById(c);
            if (contentEl) {
              contentEl.classList.add('hidden');
            }
          });

          // Activar tab y contenido seleccionado
          tab.classList.remove('text-gray-600', 'hover:text-green-600', 'hover:bg-white/50');
          tab.classList.add('bg-white', 'text-green-600', 'shadow-lg');
          content.classList.remove('hidden');
        });
      }
    });
  }

  // Función para manejar el formulario de subida de estudiantes
  function initializeStudentUploadForm() {
    const uploadForm = document.getElementById('uploadForm') as HTMLFormElement;
    const uploadBtn = document.getElementById('uploadBtn') as HTMLButtonElement;
    const uploadBtnText = document.getElementById('uploadBtnText') as HTMLSpanElement;
    const uploadSpinner = document.getElementById('uploadSpinner') as HTMLDivElement;
    const uploadStatus = document.getElementById('uploadStatus') as HTMLDivElement;
    const uploadSuccess = document.getElementById('uploadSuccess') as HTMLDivElement;
    const uploadError = document.getElementById('uploadError') as HTMLDivElement;
    const uploadErrorMessage = document.getElementById('uploadErrorMessage') as HTMLSpanElement;
    const fileInput = document.getElementById('fileInput') as HTMLInputElement;
    const selectedFileInfo = document.getElementById('selectedFileInfo') as HTMLDivElement;
    const selectedFileName = document.getElementById('selectedFileName') as HTMLParagraphElement;
    const selectedFileSize = document.getElementById('selectedFileSize') as HTMLParagraphElement;
    const removeFileBtn = document.getElementById('removeFileBtn') as HTMLButtonElement;
    
    // Función para mostrar información del archivo seleccionado
    function showSelectedFile(file: File) {
      selectedFileName.textContent = file.name;
      selectedFileSize.textContent = formatFileSize(file.size);
      selectedFileInfo.classList.remove('hidden');
    }
    
    // Función para ocultar información del archivo
    function hideSelectedFile() {
      selectedFileInfo.classList.add('hidden');
      fileInput.value = '';
    }
    
    // Función para formatear el tamaño del archivo
    function formatFileSize(bytes: number): string {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    // Manejar selección de archivo
    if (fileInput) {
      fileInput.addEventListener('change', (event) => {
        const target = event.target as HTMLInputElement;
        const file = target.files?.[0];
        
        if (file) {
          // Validar tipo de archivo
          if (file.type !== 'application/pdf') {
            showUploadError('Solo se permiten archivos PDF');
            hideSelectedFile();
            return;
          }
          
          // Validar tamaño de archivo (10MB)
          if (file.size > 10 * 1024 * 1024) {
            showUploadError('El archivo no puede ser mayor a 10MB');
            hideSelectedFile();
            return;
          }
          
          // Mostrar información del archivo
          showSelectedFile(file);
          hideUploadError();
        }
      });
    }
    
    // Manejar botón de eliminar archivo
    if (removeFileBtn) {
      removeFileBtn.addEventListener('click', () => {
        hideSelectedFile();
        hideUploadError();
      });
    }
    
    if (uploadForm) {
      uploadForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        const formData = new FormData(uploadForm);
        const taskId = formData.get('taskId') as string;
        const description = formData.get('description') as string;
        const file = formData.get('file') as File;
        
        if (!taskId) {
          showUploadError('Por favor selecciona una tarea');
          return;
        }
        
        if (!file) {
          showUploadError('Por favor selecciona un archivo PDF');
          return;
        }
        
        // Validar tipo de archivo
        if (file.type !== 'application/pdf') {
          showUploadError('Solo se permiten archivos PDF');
          return;
        }
        
        // Validar tamaño de archivo (10MB)
        if (file.size > 10 * 1024 * 1024) {
          showUploadError('El archivo no puede ser mayor a 10MB');
          return;
        }
        
        try {
          // Mostrar estado de carga
          setUploadLoading(true);
          hideUploadStatus();
          
          console.log('📤 Enviando trabajo para tarea:', taskId);
          console.log('📄 Archivo:', file.name);
          console.log('📝 Descripción:', description);
          
          // Crear FormData para la API
          const apiFormData = new FormData();
          apiFormData.append('file', file);
          if (description) {
            apiFormData.append('description', description);
          }
          
          // Llamar a la API
          // Cambiamos la URL para usar la ruta de submissions que ya está configurada correctamente
          const response = await fetch(`http://localhost:4000/api/v1/submissions/tasks/${taskId}/submissions`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: apiFormData
          });
          
          if (response.ok) {
            const result = await response.json();
            console.log('✅ Trabajo enviado exitosamente:', result);
            
            // Mostrar mensaje apropiado según si es nueva entrega o actualización
            if (result.message.includes('actualizada')) {
              showUploadSuccess('¡Trabajo actualizado exitosamente!');
            } else {
              showUploadSuccess('¡Trabajo entregado exitosamente!');
            }
            
            // Limpiar formulario
            uploadForm.reset();
            
            // Recargar entregas del estudiante y actualizar contadores
            await loadStudentSubmissions();
            
            // Actualizar contadores de tareas
            const tasks = taskManager.getTasks();
            if (tasks && tasks.length > 0) {
              await updateStudentTaskCounters(tasks);
              
              // Recargar las tareas para que se reflejen los cambios en la UI
              await loadStudentTasks();
            }
            
          } else {
            const error = await response.json();
            console.error('❌ Error del servidor:', error);
            showUploadError(error.message || 'Error al enviar el trabajo');
          }
          
        } catch (error) {
          console.error('❌ Error enviando trabajo:', error);
          showUploadError('Error de conexión. Intenta de nuevo.');
        } finally {
          setUploadLoading(false);
        }
      });
    }
    
    // Funciones auxiliares
    function setUploadLoading(loading: boolean) {
      if (uploadBtn && uploadBtnText && uploadSpinner) {
        uploadBtn.disabled = loading;
        if (loading) {
          uploadBtnText.classList.add('hidden');
          uploadSpinner.classList.remove('hidden');
        } else {
          uploadBtnText.classList.remove('hidden');
          uploadSpinner.classList.add('hidden');
        }
      }
    }
    
    function showUploadSuccess(message?: string) {
      if (uploadStatus && uploadSuccess && uploadError) {
        uploadStatus.classList.remove('hidden');
        uploadSuccess.classList.remove('hidden');
        uploadError.classList.add('hidden');
        
        // Actualizar mensaje si se proporciona uno personalizado
        if (message) {
          const successText = uploadSuccess.querySelector('span');
          if (successText) {
            successText.textContent = message;
          }
        }
        
        // Ocultar después de 5 segundos
        setTimeout(() => {
          hideUploadStatus();
        }, 5000);
      }
    }
    
    function showUploadError(message: string) {
      if (uploadStatus && uploadError && uploadErrorMessage && uploadSuccess) {
        uploadStatus.classList.remove('hidden');
        uploadError.classList.remove('hidden');
        uploadSuccess.classList.add('hidden');
        uploadErrorMessage.textContent = message;
        
        // Ocultar después de 8 segundos
        setTimeout(() => {
          hideUploadStatus();
        }, 8000);
      }
    }
    
    function hideUploadError() {
      if (uploadError) {
        uploadError.classList.add('hidden');
      }
    }
    
    function hideUploadStatus() {
      if (uploadStatus) {
        uploadStatus.classList.add('hidden');
      }
    }
  }

  // Inicializar formulario de subida cuando se configure la interfaz
  const user = authManager.getCurrentUser();
  if (user && user.role === 'estudiante') {
    initializeStudentUploadForm();
  }

  // Exponer función de logout globalmente
  (window as any).logout = () => {
    authManager.logout();
  };
});
