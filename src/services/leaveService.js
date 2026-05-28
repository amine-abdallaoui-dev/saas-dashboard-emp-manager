import api from './api';

export const createLeave = (data) => api.post('/leaves', data);
export const getLeaves = (params) => api.get('/leaves', { params });
export const getMyLeaves = (params) => api.get('/leaves/my', { params });
export const updateLeaveStatus = (id, data) => api.put(`/leaves/${id}/status`, data);
