// Módulo de utilidades de UI con helpers y componentes
export class UIManager {
  constructor() {
    this.initializeNotificationContainer();
  }

  // Inicializar contenedor de notificaciones
  private initializeNotificationContainer(): void {
    // Crear contenedor de notificaciones si no existe
    if (!document.getElementById('notificationContainer')) {
      const container = document.createElement('div');
      container.id = 'notificationContainer';
      container.className = 'fixed top-4 right-4 z-50 space-y-2';
      document.body.appendChild(container);
    }
  }

  // Helper para querySelector
  public qs(selector: string): HTMLElement | null {
    return document.querySelector(selector);
  }

  // Helper para querySelectorAll
  public qsa(selector: string): NodeListOf<HTMLElement> {
    return document.querySelectorAll(selector);
  }

  // Helper para addEventListener
  public on(element: HTMLElement | string, event: string, handler: EventListener): void {
    const el = typeof element === 'string' ? this.qs(element) : element;
    if (el) {
      el.addEventListener(event, handler);
    }
  }

  // Mostrar notificación toast
  public toast(message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info'): void {
    const container = document.getElementById('notificationContainer');
    if (!container) return;

    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = this.getNotificationClasses(type);
    
    // Configurar contenido
    notification.innerHTML = this.getNotificationContent(message, type);
    
    // Agregar al contenedor
    container.appendChild(notification);
    
    // Auto-remover después de 5 segundos
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 5000);
  }

  // Mostrar notificación de éxito
  public showSuccess(message: string): void {
    this.toast(message, 'success');
  }

  // Mostrar notificación de error
  public showError(message: string): void {
    this.toast(message, 'error');
  }

  // Mostrar notificación de información
  public showInfo(message: string): void {
    this.toast(message, 'info');
  }

  // Mostrar notificación de advertencia
  public showWarning(message: string): void {
    this.toast(message, 'warning');
  }

  // Obtener clases CSS para notificaciones
  private getNotificationClasses(type: string): string {
    const baseClasses = 'max-w-sm w-full bg-white shadow-lg rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 overflow-hidden transform transition-all duration-300 ease-in-out';
    
    const typeClasses = {
      success: 'border-l-4 border-green-400',
      error: 'border-l-4 border-red-400',
      info: 'border-l-4 border-blue-400',
      warning: 'border-l-4 border-yellow-400'
    };

    return `${baseClasses} ${typeClasses[type as keyof typeof typeClasses] || typeClasses.info}`;
  }

  // Obtener contenido HTML para notificaciones
  private getNotificationContent(message: string, type: string): string {
    const icons = {
      success: `<svg class="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
      </svg>`,
      error: `<svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
      </svg>`,
      info: `<svg class="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
      </svg>`,
      warning: `<svg class="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.725-1.36 3.49 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
      </svg>`
    };

    return `
      <div class="p-4">
        <div class="flex items-start">
          <div class="flex-shrink-0">
            ${icons[type as keyof typeof icons] || icons.info}
          </div>
          <div class="ml-3 w-0 flex-1">
            <p class="text-sm font-medium text-gray-900">
              ${message}
            </p>
          </div>
          <div class="ml-4 flex-shrink-0 flex">
            <button class="inline-flex text-gray-400 hover:text-gray-500 focus:outline-none" onclick="this.parentElement.parentElement.parentElement.remove()">
              <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Mostrar modal
  public showModal(modalId: string): void {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('hidden');
      // Agregar clase para animación de entrada
      modal.classList.add('animate-fade-in');
    }
  }

  // Ocultar modal
  public hideModal(modalId: string): void {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('animate-fade-in');
    }
  }

  // Crear spinner de carga
  public createSpinner(size: 'sm' | 'md' | 'lg' = 'md'): HTMLElement {
    const spinner = document.createElement('div');
    
    const sizeClasses = {
      sm: 'h-4 w-4',
      md: 'h-8 w-8',
      lg: 'h-12 w-12'
    };
    
    spinner.className = `animate-spin rounded-full border-2 border-gray-300 border-t-blue-600 ${sizeClasses[size]}`;
    
    return spinner;
  }

  // Mostrar spinner de carga en un elemento
  public showSpinner(element: HTMLElement | string, size: 'sm' | 'md' | 'lg' = 'md'): void {
    const el = typeof element === 'string' ? this.qs(element) : element;
    if (!el) return;

    // Limpiar contenido existente
    el.innerHTML = '';
    
    // Crear contenedor del spinner
    const container = document.createElement('div');
    container.className = 'flex flex-col items-center justify-center p-4';
    
    // Crear spinner
    const spinner = this.createSpinner(size);
    container.appendChild(spinner);
    
    // Agregar texto de carga
    const text = document.createElement('p');
    text.className = 'mt-2 text-sm text-gray-600';
    text.textContent = 'Cargando...';
    container.appendChild(text);
    
    // Agregar al elemento
    el.appendChild(container);
  }

  // Ocultar spinner de carga
  public hideSpinner(element: HTMLElement | string): void {
    const el = typeof element === 'string' ? this.qs(element) : element;
    if (!el) return;

    // Buscar y remover contenedor del spinner
    const spinnerContainer = el.querySelector('.flex.flex-col.items-center.justify-center');
    if (spinnerContainer) {
      spinnerContainer.remove();
    }
  }

  // Crear estado vacío
  public createEmptyState(title: string, description: string, icon?: string): HTMLElement {
    const container = document.createElement('div');
    container.className = 'text-center py-12';
    
    const iconHtml = icon || `
      <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
      </svg>
    `;
    
    container.innerHTML = `
      <div class="flex flex-col items-center">
        <div class="text-gray-400 mb-4">
          ${iconHtml}
        </div>
        <h3 class="text-lg font-medium text-gray-900 mb-2">${title}</h3>
        <p class="text-gray-500">${description}</p>
      </div>
    `;
    
    return container;
  }

  // Mostrar estado vacío en un elemento
  public showEmptyState(element: HTMLElement | string, title: string, description: string, icon?: string): void {
    const el = typeof element === 'string' ? this.qs(element) : element;
    if (!el) return;

    // Limpiar contenido existente
    el.innerHTML = '';
    
    // Crear y agregar estado vacío
    const emptyState = this.createEmptyState(title, description, icon);
    el.appendChild(emptyState);
  }

  // Confirmar acción
  public confirm(message: string): Promise<boolean> {
    return new Promise((resolve) => {
      const result = window.confirm(message);
      resolve(result);
    });
  }

  // Formatear fecha
  public formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    const defaultOptions: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    
    return dateObj.toLocaleDateString('es-ES', { ...defaultOptions, ...options });
  }

  // Formatear tamaño de archivo
  public formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Validar email
  public isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validar contraseña
  public isValidPassword(password: string): boolean {
    return password.length >= 6;
  }

  // Debounce function
  public debounce<T extends (...args: any[]) => any>(func: T, wait: number): T {
    let timeout: NodeJS.Timeout;
    return ((...args: any[]) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    }) as T;
  }

  // Throttle function
  public throttle<T extends (...args: any[]) => any>(func: T, limit: number): T {
    let inThrottle: boolean;
    return ((...args: any[]) => {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    }) as T;
  }

  // Copiar texto al portapapeles
  public async copyToClipboard(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      this.showSuccess('Texto copiado al portapapeles');
      return true;
    } catch (error) {
      this.showError('Error al copiar texto');
      return false;
    }
  }

  // Scroll suave a un elemento
  public scrollToElement(element: HTMLElement | string, offset: number = 0): void {
    const el = typeof element === 'string' ? this.qs(element) : element;
    if (!el) return;

    const elementPosition = el.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - offset;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  }

  // Mostrar/ocultar elemento con animación
  public toggleElement(element: HTMLElement | string, show: boolean): void {
    const el = typeof element === 'string' ? this.qs(element) : element;
    if (!el) return;

    if (show) {
      el.classList.remove('hidden');
      el.classList.add('animate-fade-in');
    } else {
      el.classList.add('hidden');
      el.classList.remove('animate-fade-in');
    }
  }
}