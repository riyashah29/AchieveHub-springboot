import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    console.log('API Request Interceptor - Token:', token ? 'exists' : 'missing');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('API Request:', config.method?.toUpperCase(), config.url, config.headers);
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.config.url, response.status, response.data);
    return response;
  },
  (error) => {
    console.error('API Response Error:', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    
    if (error.response?.status === 401) {
      console.warn('Unauthorized - Token may be invalid or expired');
      // Optionally clear localStorage and redirect to login
      // localStorage.clear();
      // window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData).then(res => res.data),
  login: (credentials) => api.post('/auth/login', credentials).then(res => res.data),
  test: () => api.get('/auth/test').then(res => res.data),
};

// Achievement APIs
export const achievementAPI = {
  getMyAchievements: () => api.get('/achievements/my').then(res => res.data),
  getAllAchievements: () => api.get('/achievements').then(res => res.data),
  getById: (id) => api.get(`/achievements/${id}`).then(res => res.data),
  create: (data) => api.post('/achievements', data).then(res => res.data),
  update: (id, data) => api.put(`/achievements/${id}`, data).then(res => res.data),
  delete: (id) => api.delete(`/achievements/${id}`).then(res => res.data),
  searchByCategory: (category) => api.get(`/achievements/search/category?category=${category}`).then(res => res.data),
  searchByDateRange: (startDate, endDate) => 
    api.get(`/achievements/search/date?startDate=${startDate}&endDate=${endDate}`).then(res => res.data),
  searchByKeyword: (keyword) => api.get(`/achievements/search/keyword?keyword=${keyword}`).then(res => res.data),
  getStudentsWithNoAchievements: () => api.get('/achievements/search/no-achievements').then(res => res.data),
  getUserAchievements: (username) => api.get(`/achievements/user/${username}`).then(res => res.data),
  search: (keyword, category) => {
    let url = '/achievements';
    const params = new URLSearchParams();
    if (keyword) params.append('keyword', keyword);
    if (category) params.append('category', category);
    if (params.toString()) url += `?${params.toString()}`;
    return api.get(url).then(res => res.data);
  },
  attachFile: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/achievements/${id}/file`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(res => res.data);
  },
  detachFile: (id) => api.delete(`/achievements/${id}/file`).then(res => res.data),
};

// File APIs
export const fileAPI = {
  upload: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(res => res.data);
  },
  download: (id) => api.get(`/files/${id}`, { responseType: 'blob' }).then(res => res.data),
  getMetadata: (id) => api.get(`/files/${id}/metadata`).then(res => res.data),
  delete: (id) => api.delete(`/files/${id}`).then(res => res.data),
};

// Query APIs (Natural Language)
export const queryAPI = {
  processQuery: (query) => api.post('/query', { query }).then(res => res.data),
  getExamples: () => api.get('/query/examples').then(res => res.data),
};

export default api;
