// Configuración de API
export const API_BASE_URL = 'http://localhost:4000/api/v1';

// Configuración de headers por defecto
export const getDefaultHeaders = () => ({
  'Content-Type': 'application/json',
});

// Configuración de headers con autenticación
export const getAuthHeaders = (token: string) => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${token}`,
});

// Función para manejar respuestas de la API
export const handleApiResponse = async (response: Response) => {
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || `Error ${response.status}: ${response.statusText}`);
  }
  
  return data;
};

// Función para realizar peticiones GET
export const apiGet = async (url: string, token?: string) => {
  const headers = token ? getAuthHeaders(token) : getDefaultHeaders();
  
  const response = await fetch(`${API_BASE_URL}${url}`, {
    method: 'GET',
    headers,
  });
  
  return handleApiResponse(response);
};

// Función para realizar peticiones POST
export const apiPost = async (url: string, data: any, token?: string) => {
  const headers = token ? getAuthHeaders(token) : getDefaultHeaders();
  
  const response = await fetch(`${API_BASE_URL}${url}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(data),
  });
  
  return handleApiResponse(response);
};

// Función para realizar peticiones PUT
export const apiPut = async (url: string, data: any, token?: string) => {
  const headers = token ? getAuthHeaders(token) : getDefaultHeaders();
  
  const response = await fetch(`${API_BASE_URL}${url}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(data),
  });
  
  return handleApiResponse(response);
};

// Función para realizar peticiones PATCH
export const apiPatch = async (url: string, data: any, token?: string) => {
  const headers = token ? getAuthHeaders(token) : getDefaultHeaders();
  
  const response = await fetch(`${API_BASE_URL}${url}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(data),
  });
  
  return handleApiResponse(response);
};

// Función para realizar peticiones DELETE
export const apiDelete = async (url: string, token?: string) => {
  const headers = token ? getAuthHeaders(token) : getDefaultHeaders();
  
  const response = await fetch(`${API_BASE_URL}${url}`, {
    method: 'DELETE',
    headers,
  });
  
  return handleApiResponse(response);
};

// Función para realizar peticiones con archivos
export const apiPostFile = async (url: string, formData: FormData, token?: string) => {
  const headers: Record<string, string> = {};
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_BASE_URL}${url}`, {
    method: 'POST',
    headers,
    body: formData,
  });
  
  return handleApiResponse(response);
};
