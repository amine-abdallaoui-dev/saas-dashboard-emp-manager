import api from './api';

export const checkIn = () => api.post('/attendance/checkin');
export const checkOut = () => api.post('/attendance/checkout');
export const getMyAttendance = (params) => api.get('/attendance/me', { params });
export const getAllAttendance = (params) => api.get('/attendance', { params });
export const getTodayStatus = () => api.get('/attendance/today');
