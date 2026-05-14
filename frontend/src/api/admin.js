import apiClient from './client';

export const getStudents = () => apiClient.get('/admin/users');
export const createStudent = (data) => apiClient.post('/admin/users', data);
export const resetPassword = (id, newPassword) => apiClient.patch(`/admin/users/${id}/password`, { newPassword });
export const adjustPoints = (id, delta) => apiClient.patch(`/admin/users/${id}/points`, { delta });
export const deleteStudent = (id) => apiClient.delete(`/admin/users/${id}`);
export const createMatch = (userIdA, userIdB) => apiClient.post('/admin/match', { userIdA, userIdB });
