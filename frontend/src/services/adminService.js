import api from './api';

export const adminService = {
  stats: () => api.get('/admin/stats'),
  users: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.patch(`/admin/users/${id}`, data),
  gigs: (params) => api.get('/admin/gigs', { params }),
  moderateGig: (id, data) => api.patch(`/admin/gigs/${id}`, data),
  orders: () => api.get('/admin/orders'),
  payments: () => api.get('/admin/payments'),
  reports: () => api.get('/admin/reports'),
};
