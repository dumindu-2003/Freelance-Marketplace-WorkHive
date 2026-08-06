import api from './api';

export const paymentService = {
  checkout: (orderId) => api.post(`/payments/checkout/${orderId}`),
  confirm: (data) => api.post('/payments/confirm', data),
  history: () => api.get('/payments/history'),
  invoice: (id) => api.get(`/payments/invoice/${id}`),
};
