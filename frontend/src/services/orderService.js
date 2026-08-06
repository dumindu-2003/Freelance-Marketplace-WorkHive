import api from './api';

export const orderService = {
  create: (data) => api.post('/orders', data),
  getMine: (params) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, data) => api.patch(`/orders/${id}/status`, data),
};
