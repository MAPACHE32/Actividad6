// Configuración de APIs
export const API_CONFIG = {
  // Google Books API - Puedes obtener una key gratuita en:
  // https://console.cloud.google.com/apis/credentials
  GOOGLE_BOOKS_API_KEY: process.env.EXPO_PUBLIC_GOOGLE_BOOKS_API_KEY || '',
  
  // URLs base
  GOOGLE_BOOKS_BASE_URL: 'https://www.googleapis.com/books/v1',
};

// Función para construir URLs con API key
export const buildApiUrl = (endpoint: string, includeKey: boolean = true): string => {
  const baseUrl = API_CONFIG.GOOGLE_BOOKS_BASE_URL;
  const apiKey = API_CONFIG.GOOGLE_BOOKS_API_KEY;
  
  if (includeKey && apiKey) {
    const separator = endpoint.includes('?') ? '&' : '?';
    return `${baseUrl}${endpoint}${separator}key=${apiKey}`;
  }
  
  return `${baseUrl}${endpoint}`;
};
