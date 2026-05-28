import api from './api';

export const getDashboardStats = () => api.get('/dashboard/stats');
export const getMonthlyGrowth = () => api.get('/dashboard/monthly-growth');
export const getDepartmentDistribution = () => api.get('/dashboard/department-distribution');
export const getSalaryAnalytics = () => api.get('/dashboard/salary-analytics');
