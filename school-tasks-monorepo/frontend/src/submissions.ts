// Módulo para manejo de entregas con subida y descarga de archivos
import { api, getFileUrl } from './api/ApiClient.js';
import { UIManager } from './ui.js';

// Interfaz para entrega
interface Submission {
  _id: string;
  task: {
    _id: string;
    title: string;
    description: string;
    dueDate: string;
  };
  student: {
    _id: string;
    name: string;
    email: string;
  };
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: string;
  grade?: number;
  feedback?: string;
  createdAt: string;
  updatedAt: string;
}

// Clase para manejar las entregas
export class SubmissionManager {
  private ui: UIManager;
  private currentUser: any;

  constructor() {
    this.ui = new UIManager();
    this.currentUser = this.getCurrentUser();
    this.initializeEventListeners();
  }

  // Obtener usuario actual del localStorage
  private getCurrentUser(): any {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  // Inicializar event listeners
  private initializeEventListeners(): void {
    // Formulario de subida de archivo
    const uploadForm = document.getElementById('uploadForm') as HTMLFormElement;
    if (uploadForm) {
      uploadForm.addEventListener('submit', this.handleFileUpload.bind(this));
    }

    // Input de archivo con validación
    const fileInput = document.getElementById('fileInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.addEventListener('change', this.handleFileSelect.bind(this));
    }

    // Selector de tarea para profesores
    const taskSelect = document.getElementById('taskSelect') as HTMLSelectElement;
    if (taskSelect) {
      taskSelect.addEventListener('change', this.loadTaskSubmissions.bind(this));
    }

    // Modal de entregas
    const submissionsModal = document.getElementById('submissionsModal');
    const closeSubmissionsModal = document.getElementById('closeSubmissionsModal');

    if (closeSubmissionsModal) {
      closeSubmissionsModal.addEventListener('click', this.hideSubmissionsModal.bind(this));
    }

    // Cerrar modal al hacer clic fuera
    if (submissionsModal) {
      submissionsModal.addEventListener('click', (e) => {
        if (e.target === submissionsModal) {
          this.hideSubmissionsModal();
        }
      });
    }
  }

  // Cargar tareas para el selector de subida (estudiantes)
  public async loadTasksForUpload(): Promise<void> {
    try {
      const response = await api.get('/tasks');
      
      if (response.data && Array.isArray(response.data)) {
        this.populateTaskSelect(response.data, 'taskSelectUpload');
      }
    } catch (error) {
      console.error('Error al cargar tareas:', error);
    }
  }

  // Cargar tareas para el selector de profesores
  public async loadTasksForProfessor(): Promise<void> {
    try {
      const response = await api.get('/tasks');
      
      if (response.data && Array.isArray(response.data)) {
        this.populateTaskSelect(response.data, 'taskSelect');
        // Mostrar selector solo para profesores
        const taskSelector = document.getElementById('taskSelector');
        if (taskSelector && this.currentUser?.role === 'profesor') {
          taskSelector.classList.remove('hidden');
        }
      }
    } catch (error) {
      console.error('Error al cargar tareas:', error);
    }
  }

  // Poblar selector de tareas
  private populateTaskSelect(tasks: any[], selectId: string): void {
    const taskSelect = document.getElementById(selectId) as HTMLSelectElement;
    if (!taskSelect) return;

    // Limpiar opciones existentes (excepto la primera)
    taskSelect.innerHTML = '<option value="">Selecciona una tarea</option>';

    // Agregar tareas disponibles
    tasks.forEach(task => {
      const option = document.createElement('option');
      option.value = task._id;
      option.textContent = task.title;
      taskSelect.appendChild(option);
    });
  }

  // Manejar selección de archivo
  private handleFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    const fileError = document.getElementById('fileError');

    if (!fileError) return;

    // Limpiar errores anteriores
    fileError.classList.add('hidden');
    fileError.textContent = '';

    if (!file) return;

    // Validar tipo de archivo
    if (file.type !== 'application/pdf') {
      fileError.textContent = 'Solo se permiten archivos PDF';
      fileError.classList.remove('hidden');
      input.value = '';
      return;
    }

    // Validar tamaño (10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB en bytes
    if (file.size > maxSize) {
      fileError.textContent = 'El archivo no puede ser mayor a 10MB';
      fileError.classList.remove('hidden');
      input.value = '';
      return;
    }

    // Mostrar información del archivo seleccionado
    this.updateFileInfo(file);
  }

  // Actualizar información del archivo seleccionado
  private updateFileInfo(file: File): void {
    const fileInfo = document.getElementById('fileInfo');
    if (!fileInfo) return;

    const fileSize = (file.size / 1024 / 1024).toFixed(2);
    fileInfo.innerHTML = `
      <div class="text-sm text-gray-600">
        <strong>Archivo seleccionado:</strong> ${file.name}<br>
        <strong>Tamaño:</strong> ${fileSize} MB
      </div>
    `;
    fileInfo.classList.remove('hidden');
  }

  // Manejar subida de archivo
  private async handleFileUpload(event: Event): Promise<void> {
    event.preventDefault();
    
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    
    const taskId = formData.get('taskId') as string;
    const file = formData.get('file') as File;

    if (!taskId) {
      this.ui.showError('Por favor, selecciona una tarea');
      return;
    }

    if (!file) {
      this.ui.showError('Por favor, selecciona un archivo PDF');
      return;
    }

    try {
      this.setLoading('upload', true);
      
      // Crear FormData para la subida
      const uploadData = new FormData();
      uploadData.append('file', file);

      await api.post(`/tasks/${taskId}/submissions`, uploadData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      this.ui.showSuccess('Archivo subido exitosamente');
      
      // Limpiar formulario
      form.reset();
      const fileInfo = document.getElementById('fileInfo');
      if (fileInfo) {
        fileInfo.classList.add('hidden');
      }
      
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error al subir el archivo';
      this.ui.showError(message);
    } finally {
      this.setLoading('upload', false);
    }
  }

  // Cargar entregas del usuario actual (estudiantes)
  public async loadMySubmissions(): Promise<void> {
    try {
      this.showLoading('submissions');
      
      const response = await api.get<Submission[]>('/submissions/mine');
      
      if (response.data) {
        this.renderSubmissions(response.data);
        this.hideLoading('submissions');
      }
    } catch (error) {
      this.hideLoading('submissions');
      this.ui.showError(error instanceof Error ? error.message : 'Error al cargar las entregas');
      this.showEmptyState('submissions');
    }
  }

  // Cargar entregas de una tarea específica (profesores)
  public async loadTaskSubmissions(): Promise<void> {
    const taskSelect = document.getElementById('taskSelect') as HTMLSelectElement;
    const taskId = taskSelect?.value;

    if (!taskId) {
      this.showEmptyState('submissions');
      return;
    }

    try {
      this.showLoading('submissions');
      
      const response = await api.get<Submission[]>(`/tasks/${taskId}/submissions`);
      
      if (response.data) {
        this.renderSubmissions(response.data);
        this.hideLoading('submissions');
      }
    } catch (error) {
      this.hideLoading('submissions');
      this.ui.showError(error instanceof Error ? error.message : 'Error al cargar las entregas');
      this.showEmptyState('submissions');
    }
  }

  // Renderizar lista de entregas
  private renderSubmissions(submissions: Submission[]): void {
    const submissionsTable = document.getElementById('submissionsTable');
    const submissionsEmpty = document.getElementById('submissionsEmpty');
    
    if (!submissionsTable || !submissionsEmpty) return;

    if (submissions.length === 0) {
      submissionsTable.classList.add('hidden');
      submissionsEmpty.classList.remove('hidden');
      return;
    }

    submissionsTable.classList.remove('hidden');
    submissionsEmpty.classList.add('hidden');

    const tableBody = submissionsTable.querySelector('tbody') || this.createSubmissionsTableStructure(submissionsTable);

    // Limpiar contenido existente
    tableBody.innerHTML = '';

    // Renderizar cada entrega
    submissions.forEach(submission => {
      const row = this.createSubmissionRow(submission);
      tableBody.appendChild(row);
    });
  }

  // Crear estructura de tabla de entregas
  private createSubmissionsTableStructure(container: HTMLElement): HTMLTableSectionElement {
    const table = document.createElement('table');
    table.className = 'min-w-full divide-y divide-gray-200';
    
    const thead = document.createElement('thead');
    thead.className = 'bg-gray-50';
    
    // Headers según el rol del usuario
    const headers = this.currentUser?.role === 'profesor' 
      ? ['Estudiante', 'Archivo', 'Fecha de entrega', 'Tamaño', 'Acciones']
      : ['Tarea', 'Archivo', 'Fecha de entrega', 'Tamaño', 'Acciones'];
    
    thead.innerHTML = `
      <tr>
        ${headers.map(header => `<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">${header}</th>`).join('')}
      </tr>
    `;
    
    const tbody = document.createElement('tbody');
    tbody.className = 'bg-white divide-y divide-gray-200';
    
    table.appendChild(thead);
    table.appendChild(tbody);
    container.appendChild(table);
    
    return tbody;
  }

  // Crear fila de entrega
  private createSubmissionRow(submission: Submission): HTMLTableRowElement {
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

    // Contenido de la primera columna según el rol
    const firstColumn = this.currentUser?.role === 'profesor' 
      ? `<div class="text-sm font-medium text-gray-900">${submission.student.name}</div>
         <div class="text-sm text-gray-500">${submission.student.email}</div>`
      : `<div class="text-sm font-medium text-gray-900">${submission.task.title}</div>
         <div class="text-sm text-gray-500">${submission.task.description}</div>`;

    row.innerHTML = `
      <td class="px-6 py-4 whitespace-nowrap">
        ${firstColumn}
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
          <button class="text-blue-600 hover:text-blue-900 download-submission" data-submission-id="${submission._id}">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
          </button>
          ${this.currentUser?.role === 'estudiante' ? `
            <button class="text-red-600 hover:text-red-900 delete-submission" data-submission-id="${submission._id}">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
            </button>
          ` : ''}
        </div>
      </td>
    `;

    // Agregar event listeners
    this.attachSubmissionRowListeners(row, submission);

    return row;
  }

  // Adjuntar event listeners a los botones de la fila
  private attachSubmissionRowListeners(row: HTMLTableRowElement, submission: Submission): void {
    const downloadBtn = row.querySelector('.download-submission');
    const deleteBtn = row.querySelector('.delete-submission');

    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => this.downloadSubmission(submission));
    }

    if (deleteBtn) {
      deleteBtn.addEventListener('click', () => this.deleteSubmission(submission._id));
    }
  }

  // Descargar archivo de entrega
  private async downloadSubmission(submission: Submission): Promise<void> {
    try {
      const fileUrl = getFileUrl(submission.filePath);
      
      // Crear enlace temporal para descarga
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = submission.fileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
    } catch (error) {
      this.ui.showError('Error al descargar el archivo');
    }
  }

  // Eliminar entrega
  private async deleteSubmission(submissionId: string): Promise<void> {
    if (!confirm('¿Estás seguro de que quieres eliminar esta entrega?')) {
      return;
    }

    try {
      await api.delete(`/submissions/${submissionId}`);
      this.ui.showSuccess('Entrega eliminada exitosamente');
      await this.loadMySubmissions();
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error al eliminar la entrega';
      this.ui.showError(message);
    }
  }


  // Ocultar modal de entregas
  private hideSubmissionsModal(): void {
    const modal = document.getElementById('submissionsModal');
    if (modal) {
      modal.classList.add('hidden');
    }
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
    const empty = document.getElementById(`${type}Empty`);
    if (empty) {
      empty.classList.remove('hidden');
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
}