import api from './api';

export const userService = {
  getFreelancers: (params) => api.get('/users/freelancers', { params }),
  getProfile: (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.put('/users/profile', data),
  getDashboard: () => api.get('/users/dashboard'),
  saveGig: (gigId) => api.post(`/users/save-gig/${gigId}`),
  saveFreelancer: (id) => api.post(`/users/save-freelancer/${id}`),
};
