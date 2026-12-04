import { apiClient } from './apiClient';

export const serviceRequestsService = {
  getAll: (params) => apiClient.get('/requests', params),
  getById: (id) => apiClient.get(`/requests/${id}`),
  create: (payload) => apiClient.post('/requests', payload),
  update: (id, payload) => apiClient.put(`/requests/${id}`, payload),
  updateStatus: (id, payload) => apiClient.patch(`/requests/${id}/status`, payload),
  remove: (id) => apiClient.delete(`/requests/${id}`),
};
