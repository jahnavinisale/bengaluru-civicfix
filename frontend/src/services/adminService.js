import api from './api';

export const adminService = {
  async getDashboard() {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },
  async getUsers(params = {}) {
    const { data } = await api.get('/admin/users', { params });
    return data;
  },
  async createOfficial(payload) {
    const { data } = await api.post('/admin/officials', payload);
    return data;
  },
  async updateUser(id, payload) {
    const { data } = await api.put(`/admin/users/${id}`, payload);
    return data;
  },
  async deleteUser(id) {
    const { data } = await api.delete(`/admin/users/${id}`);
    return data;
  },
  async getOfficials() {
    const { data } = await api.get('/admin/officials');
    return data;
  },
  async getAllComplaints(params = {}) {
    const { data } = await api.get('/admin/complaints', { params });
    return data;
  },
  async getCategories() {
    const { data } = await api.get('/admin/categories');
    return data;
  },
  async createCategory(payload) {
    const { data } = await api.post('/admin/categories', payload);
    return data;
  },
  async updateCategory(id, payload) {
    const { data } = await api.put(`/admin/categories/${id}`, payload);
    return data;
  },
  async deleteCategory(id) {
    const { data } = await api.delete(`/admin/categories/${id}`);
    return data;
  },
};
