// Módulo de autenticación con manejo de formularios y validación
import { api } from './api/ApiClient.js';

// Interfaz para usuario
interface User {
  id: string;
  name: string;
  email: string;
  role: 'profesor' | 'estudiante';
}

// Interfaz para respuesta de autenticación
interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

// Clase para manejar la autenticación
export class AuthManager {
  constructor() {
    this.initializeEventListeners();
  }

  // Inicializar event listeners para los formularios
  private initializeEventListeners(): void {
    // Formulario de login
    const loginForm = document.getElementById('loginFormElement') as HTMLFormElement;
    if (loginForm) {
      loginForm.addEventListener('submit', this.handleLogin.bind(this));
    }

    // Formulario de registro
    const registerForm = document.getElementById('registerFormElement') as HTMLFormElement;
    if (registerForm) {
      registerForm.addEventListener('submit', this.handleRegister.bind(this));
    }

    // Botones para alternar entre formularios
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');

    if (loginTab) {
      loginTab.addEventListener('click', this.showLoginForm.bind(this));
    }

    if (registerTab) {
      registerTab.addEventListener('click', this.showRegisterForm.bind(this));
    }

    // Botón de logout en dashboard
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', this.logout.bind(this));
    }
  }

  // Mostrar formulario de registro
  private showRegisterForm(): void {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');

    if (loginForm) loginForm.classList.add('hidden');
    if (registerForm) registerForm.classList.remove('hidden');
    if (loginTab) {
      loginTab.classList.remove('bg-white', 'text-blue-600', 'shadow-sm');
      loginTab.classList.add('text-gray-500', 'hover:text-gray-700');
    }
    if (registerTab) {
      registerTab.classList.remove('text-gray-500', 'hover:text-gray-700');
      registerTab.classList.add('bg-white', 'text-blue-600', 'shadow-sm');
    }
  }

  // Mostrar formulario de login
  private showLoginForm(): void {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');

    if (loginForm) loginForm.classList.remove('hidden');
    if (registerForm) registerForm.classList.add('hidden');
    if (loginTab) {
      loginTab.classList.remove('text-gray-500', 'hover:text-gray-700');
      loginTab.classList.add('bg-white', 'text-blue-600', 'shadow-sm');
    }
    if (registerTab) {
      registerTab.classList.remove('bg-white', 'text-blue-600', 'shadow-sm');
      registerTab.classList.add('text-gray-500', 'hover:text-gray-700');
    }
  }

  // Manejar envío del formulario de login
  private async handleLogin(event: Event): Promise<void> {
    event.preventDefault();
    
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    // Validación básica
    if (!email || !password) {
      this.showAlert('Por favor, completa todos los campos', 'error');
      return;
    }

    if (!this.isValidEmail(email)) {
      this.showAlert('Por favor, ingresa un email válido', 'error');
      return;
    }

    try {
      this.setLoading('login', true);
      
      // Llamar a la API de login
      const response = await api.post<AuthResponse>('/auth/login', {
        email,
        password
      });
      
      // Guardar token y usuario en localStorage
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      this.showAlert('Inicio de sesión exitoso', 'success');
      
      // Redirigir al dashboard después de un breve delay
      setTimeout(() => {
        console.log('🔄 Redirigiendo al dashboard...');
        window.location.href = '/dashboard.html';
      }, 1000);
      
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error al iniciar sesión';
      this.showAlert(message, 'error');
    } finally {
      this.setLoading('login', false);
    }
  }

  // Manejar envío del formulario de registro
  private async handleRegister(event: Event): Promise<void> {
    event.preventDefault();
    
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const role = formData.get('role') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    // Validaciones básicas
    if (!name || !email || !role || !password || !confirmPassword) {
      this.showAlert('Por favor, completa todos los campos obligatorios', 'error');
      return;
    }

    if (!this.isValidEmail(email)) {
      this.showAlert('Por favor, ingresa un email válido', 'error');
      return;
    }

    if (password !== confirmPassword) {
      this.showAlert('Las contraseñas no coinciden', 'error');
      return;
    }

    if (!this.isValidPassword(password)) {
      this.showAlert('La contraseña debe tener al menos 6 caracteres', 'error');
      return;
    }

    try {
      this.setLoading('register', true);
      
      // Llamar a la API de registro
      const response = await api.post<AuthResponse>('/auth/register', {
        name,
        email,
        password,
        role: role as 'profesor' | 'estudiante'
      });
      
      // Guardar token y usuario en localStorage
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      this.showAlert('Registro exitoso', 'success');
      
      // Redirigir al dashboard después de un breve delay
      setTimeout(() => {
        console.log('🔄 Redirigiendo al dashboard...');
        window.location.href = '/dashboard.html';
      }, 1000);
      
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error al registrarse';
      this.showAlert(message, 'error');
    } finally {
      this.setLoading('register', false);
    }
  }

  // Función para hacer logout
  public async logout(): Promise<void> {
    try {
      // Limpiar datos del localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Redirigir al login
      window.location.href = '/index.html';
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  }

  // Función para verificar si el usuario está autenticado
  public isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    return !!token;
  }

  // Función para obtener el usuario actual
  public getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  // Función para actualizar la información del usuario en el dashboard
  public updateUserInfo(): void {
    const user = this.getCurrentUser();
    if (user) {
      const userNameEl = document.getElementById('userName');
      const userRoleEl = document.getElementById('userRole');
      const userInitialsEl = document.getElementById('userInitials');

      if (userNameEl) userNameEl.textContent = user.name;
      if (userRoleEl) userRoleEl.textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);
      if (userInitialsEl) {
        const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase();
        userInitialsEl.textContent = initials;
      }
    }
  }

  // Validar email
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validar contraseña
  private isValidPassword(password: string): boolean {
    return password.length >= 6;
  }

  // Mostrar alerta con estilos de Tailwind
  private showAlert(message: string, type: 'success' | 'error' | 'info' | 'warning'): void {
    // Crear elemento de alerta
    const alert = document.createElement('div');
    alert.className = `fixed top-4 right-4 z-50 max-w-sm w-full bg-white shadow-lg rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 overflow-hidden transform transition-all duration-300 ease-in-out`;
    
    // Colores según el tipo
    const colors = {
      success: 'text-green-800 bg-green-50 border-green-200',
      error: 'text-red-800 bg-red-50 border-red-200',
      info: 'text-blue-800 bg-blue-50 border-blue-200',
      warning: 'text-yellow-800 bg-yellow-50 border-yellow-200'
    };

    // Iconos según el tipo
    const icons = {
      success: `<svg class="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" /></svg>`,
      error: `<svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" /></svg>`,
      info: `<svg class="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" /></svg>`,
      warning: `<svg class="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.725-1.36 3.49 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" /></svg>`
    };

    alert.innerHTML = `
      <div class="p-4">
        <div class="flex items-start">
          <div class="flex-shrink-0">
            ${icons[type]}
          </div>
          <div class="ml-3 w-0 flex-1">
            <p class="text-sm font-medium ${colors[type]}">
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

    // Agregar al DOM
    document.body.appendChild(alert);

    // Auto-remover después de 5 segundos
    setTimeout(() => {
      if (alert.parentNode) {
        alert.parentNode.removeChild(alert);
      }
    }, 5000);
  }

  // Establecer estado de carga para botones
  private setLoading(formType: 'login' | 'register', loading: boolean): void {
    const button = document.getElementById(`${formType}Btn`) as HTMLButtonElement;
    const buttonText = document.getElementById(`${formType}BtnText`) as HTMLSpanElement;
    const spinner = document.getElementById(`${formType}Spinner`) as HTMLDivElement;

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