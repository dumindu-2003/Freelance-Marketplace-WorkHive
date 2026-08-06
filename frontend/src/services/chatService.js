import api from './api';

export const chatService = {
  getConversations: () => api.get('/chat'),
  createConversation: (data) => api.post('/chat', data),
  getMessages: (id) => api.get(`/chat/${id}/messages`),
  sendMessage: (id, data) => api.post(`/chat/${id}/messages`, data),
};
