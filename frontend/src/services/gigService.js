import api from './api';

export const gigService = {
  getAll: (params) => api.get('/gigs', { params }),
  getFeatured: () => api.get('/gigs/featured'),
  getById: (id) => api.get(`/gigs/${id}`),
  getMine: () => api.get('/gigs/mine'),
  create: (data) => api.post('/gigs', data),
  update: (id, data) => api.put(`/gigs/${id}`, data),
  remove: (id) => api.delete(`/gigs/${id}`),
};
