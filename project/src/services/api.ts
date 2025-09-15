import axios from 'axios';

const API_BASE_URL = 'http://localhost:4001/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('currentUser');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
};

// Products API
export const productsAPI = {
  getAll: () => api.get('/products'),
  getById: (id: string) => api.get(`/products/${id}`),
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
};

// Recipes API
export const recipesAPI = {
  getAll: () => api.get('/recipes'),
  getById: (id: string) => api.get(`/recipes/${id}`),
  create: (data: any) => api.post('/recipes', data),
  update: (id: string, data: any) => api.put(`/recipes/${id}`, data),
  delete: (id: string) => api.delete(`/recipes/${id}`),
};

// Suppliers API
export const suppliersAPI = {
  getAll: () => api.get('/suppliers'),
  getById: (id: string) => api.get(`/suppliers/${id}`),
  create: (data: any) => api.post('/suppliers', data),
  update: (id: string, data: any) => api.put(`/suppliers/${id}`, data),
  delete: (id: string) => api.delete(`/suppliers/${id}`),
};

// Stock API
export const stockAPI = {
  getTransactions: (params?: any) => api.get('/stock/transactions', { params }),
  getTransaction: (id: string) => api.get(`/stock/transactions/${id}`),
  createTransaction: (data: any) => api.post('/stock/transactions', data),
  getLowStock: () => api.get('/stock/low'),
  getSummary: () => api.get('/stock/summary'),
};

// Orders API
export const ordersAPI = {
  create: (data: any) => api.post('/orders', data),
  getById: (id: string) => api.get(`/orders/${id}`),
  accept: (id: string) => api.post(`/orders/${id}/accept`),
  complete: (id: string) => api.post(`/orders/${id}/complete`),
  getByStation: (station: string) => api.get(`/orders/station/${station}`),
  getReady: () => api.get('/orders/ready'),
  getActive: () => api.get('/orders/active'),
};

// Sales API
export const salesAPI = {
  getAll: (params?: any) => api.get('/sales', { params }),
  getById: (id: string) => api.get(`/sales/${id}`),
  process: (data: any) => api.post('/sales', data),
  getSummary: (params?: any) => api.get('/sales/summary', { params }),
};

// Reports API
export const reportsAPI = {
  getToday: () => api.get('/reports/today'),
  getSalesByProduct: (params?: any) => api.get('/reports/sales-by-product', { params }),
  getSalesByPayment: (params?: any) => api.get('/reports/sales-by-payment', { params }),
  getStockSummary: () => api.get('/reports/stock-summary'),
  getOrdersSummary: (params?: any) => api.get('/reports/orders-summary', { params }),
  getHourlySales: (params?: any) => api.get('/reports/hourly-sales', { params }),
};

export default api;
