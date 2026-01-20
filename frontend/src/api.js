import axios from 'axios';

const API_URL = 'http://localhost:8000';

const api = axios.create({
    baseURL: API_URL,
});

import { auth } from './firebase';

api.interceptors.request.use(async (config) => {
    // If user is logged in via Firebase, get fresh ID token
    if (auth.currentUser) {
        const token = await auth.currentUser.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const signup = (userData) => api.post('/auth/signup', userData);
export const login = (credentials) => api.post('/auth/login', credentials);
export const uploadRecord = (formData) => api.post('/records', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
});
export const searchRecords = (query) => api.post('/records/search', query);
export const deleteRecord = (id) => api.delete(`/records/${id}`);
export const getMyRecords = () => api.get('/records/patient');
export const getAuditLogs = () => api.get('/audit-logs');


export const createAppointment = (data) => api.post('/appointments', data);
export const getAppointments = () => api.get('/appointments');
export const updateAppointmentStatus = (id, status) => api.patch(`/appointments/${id}`, { status });

export const getProfile = () => api.get('/auth/profile');
export const updateProfile = (data) => api.put('/auth/profile', data);
export const getStats = () => api.get('/stats');

export default api;
