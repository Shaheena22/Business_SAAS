import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically inject JWT Token from LocalStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle session expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear local storage and force redirect to login
      localStorage.removeItem('token');
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  createManager: (data) => api.post('/auth/create-manager', data),
  getManagers: () => api.get('/auth/managers'),
  updateManager: (id, data) => api.put(`/auth/managers/${id}`, data),
  toggleManagerStatus: (id) => api.put(`/auth/managers/${id}/status`),
  exportAndDeleteManager: (id) => api.delete(`/auth/managers/${id}/export`, { responseType: 'blob' }),
  getMe: () => api.get('/auth/me'),
};

export const customerAPI = {
  getCustomers: (params) => api.get('/customers', { params }),
  createCustomer: (data) => api.post('/customers', data),
  updateCustomer: (id, data) => api.put(`/customers/${id}`, data),
  deleteCustomer: (id) => api.delete(`/customers/${id}`),
  addNote: (id, text) => api.post(`/customers/${id}/notes`, { text }),
  sendEmail: (id, data) => api.post(`/customers/${id}/send-email`, data),
};

export const inventoryAPI = {
  getProducts: (params) => api.get('/inventory/products', { params }),
  createProduct: (data) => api.post('/inventory/products', data),
  updateProduct: (id, data) => api.put(`/inventory/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/inventory/products/${id}`),
  adjustStock: (data) => api.post('/inventory/adjust', data),
  getSuppliers: () => api.get('/inventory/suppliers'),
  createSupplier: (data) => api.post('/inventory/suppliers', data),
};

export const orderAPI = {
  getOrders: (params) => api.get('/orders', { params }),
  createOrder: (data) => api.post('/orders', data),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
  returnOrder: (id) => api.post(`/orders/${id}/return`),
};

export const financeAPI = {
  getInvoices: () => api.get('/finance/invoices'),
  getInvoice: (id) => api.get(`/finance/invoices/${id}`),
  createPayment: (data) => api.post('/finance/payments', data),
  getPurchases: (params) => api.get('/finance/purchases', { params }),
  createPurchase: (data) => api.post('/finance/purchases', data),
  getExpenses: () => api.get('/finance/expenses'),
  createExpense: (data) => api.post('/finance/expenses', data),
  getProfitAnalysis: (params) => api.get('/finance/profit-analysis', { params }),
};

export const staffAPI = {
  getEmployees: () => api.get('/staff/employees'),
  createEmployee: (data) => api.post('/staff/employees', data),
  recordAttendance: (data) => api.post('/staff/attendance', data),
  getAttendance: () => api.get('/staff/attendance'),
  requestLeave: (data) => api.post('/staff/leaves', data),
  getLeaves: () => api.get('/staff/leaves'),
  updateLeaveStatus: (id, status) => api.put(`/staff/leaves/${id}`, { status }),
  getTasks: () => api.get('/staff/tasks'),
  createTask: (data) => api.post('/staff/tasks', data),
  updateTaskStatus: (id, status) => api.put(`/staff/tasks/${id}/status`, { status }),
};

export const logsAPI = {
  getAuditLogs: (params) => api.get('/audit-logs', { params }),
};

export const aiAPI = {
  getSalesForecast: () => api.get('/ai/forecast/sales'),
  getInventoryForecast: () => api.get('/ai/forecast/inventory'),
};

export const reportsAPI = {
  getSalesReport: (params) => api.get('/reports/sales', { params }),
  getInventoryReport: () => api.get('/reports/inventory'),
  getCustomerReport: () => api.get('/reports/customers'),
  exportSalesCSV: () => api.get('/reports/export/sales'),
};

export const settingsAPI = {
  getSettings: () => api.get('/settings'),
  updateSettings: (data) => api.put('/settings', data),
  getDbStatus: () => api.get('/settings/db-status'),
};

export default api;
