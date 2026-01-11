import axios from 'axios';

// Создаем экземпляр axios с базовой конфигурацией
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Функция для кодирования строки в Base64 с поддержкой UTF-8
const base64Encode = (str) => {
  try {
    // Используем TextEncoder для правильной обработки UTF-8
    const utf8Bytes = new TextEncoder().encode(str);
    let binary = '';
    utf8Bytes.forEach(byte => binary += String.fromCharCode(byte));
    return btoa(binary);
  } catch (e) {
    // Fallback для старых браузеров
    return btoa(unescape(encodeURIComponent(str)));
  }
};

// Функция для создания заголовка авторизации
export const createAuthHeader = (username, password) => {
  const authString = `${username}:${password}`;
  return `Basic ${base64Encode(authString)}`;
};

// Функция для выполнения авторизованных запросов
export const authenticatedRequest = async (config, credentials) => {
  const headers = {
    ...config.headers,
    Authorization: createAuthHeader(credentials.username, credentials.password)
  };
  
  return api({
    ...config,
    headers
  });
};

// API методы
export const authAPI = {
  login: async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    return response.data;
  },
  
  getUsers: async () => {
    const response = await api.get('/auth/users');
    return response.data;
  }
};

export const dataAPI = {
  getForecasts: async (credentials) => {
    const response = await authenticatedRequest(
      { method: 'get', url: '/data/forecasts' },
      credentials
    );
    return response.data;
  },
  
  getStations: async (credentials) => {
    const response = await authenticatedRequest(
      { method: 'get', url: '/data/stations' },
      credentials
    );
    return response.data;
  }
};

export default api;
