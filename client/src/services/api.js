import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 认证 API
export const authApi = {
  login: (username, password) => 
    api.post('/auth/login', { username, password }),
  
  logout: () => 
    api.post('/auth/logout'),
  
  getCurrentUser: () => 
    api.get('/auth/current'),
};

// 公告 API
export const announcementApi = {
  getAll: (params = {}) => 
    api.get('/announcements', { params }),
  
  getById: (id) => 
    api.get(`/announcements/${id}`),
  
  getAdminAll: (params = {}) => 
    api.get('/announcements/admin', { params }),
  
  create: (data) => 
    api.post('/announcements', data),
  
  update: (id, data) => 
    api.put(`/announcements/${id}`, data),
  
  delete: (id) => 
    api.delete(`/announcements/${id}`),
  
  getCategories: () => 
    api.get('/announcements/categories'),
};

export default api;
