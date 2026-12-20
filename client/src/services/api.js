import axios from 'axios';

const TOKEN_KEY = 'andaaz_se_token';
const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export const api = axios.create({
  baseURL: API_ORIGIN ? `${API_ORIGIN}/api` : '/api',
  timeout: 60000,
});

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('/uploads/') && API_ORIGIN) {
    return `${API_ORIGIN}${url}`;
  }
  return url;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return err?.response?.data?.error || err?.message || fallback;
}

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const recipesApi = {
  getAiStatus: () => api.get('/recipes/ai-status').then((r) => r.data),
  getStats: () => api.get('/recipes/stats').then((r) => r.data),
  list: (params = {}) => api.get('/recipes', { params }).then((r) => r.data),
  getById: (id) => api.get(`/recipes/${id}`).then((r) => r.data),
  update: (id, payload) => api.put(`/recipes/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/recipes/${id}`).then((r) => r.data),
  processVideo: (formData, onUploadProgress) =>
    api
      .post('/recipes/process', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 300000,
        onUploadProgress,
      })
      .then((r) => r.data),
  getJobStatus: (jobId) => api.get(`/recipes/jobs/${jobId}`).then((r) => r.data),
};
