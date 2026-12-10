import api from './api';

export const complaintService = {
  async getMetadata() {
    const { data } = await api.get('/categories');
    return data;
  },
  async getStats() {
    const { data } = await api.get('/complaints/stats');
    return data;
  },
  async getComplaints(params = {}) {
    const { data } = await api.get('/complaints', { params });
    return data;
  },
  async getComplaintById(id) {
    const { data } = await api.get(`/complaints/${id}`);
    return data;
  },
  async createComplaint(formData) {
    const { data } = await api.post('/complaints', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async updateComplaint(id, formData) {
    const { data } = await api.put(`/complaints/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async deleteComplaint(id) {
    const { data } = await api.delete(`/complaints/${id}`);
    return data;
  },
  async updateStatus(id, payload) {
    const { data } = await api.patch(`/complaints/${id}/status`, payload);
    return data;
  },
  async assignOfficial(id, payload) {
    const { data } = await api.patch(`/complaints/${id}/assign`, payload);
    return data;
  },
};
