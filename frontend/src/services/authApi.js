import api from './axios';

export const registerUser = (data) => api.post('/auth/register', data).then((res) => res.data.data);

export const loginUser = (data) => api.post('/auth/login', data).then((res) => res.data.data);

export const logoutUser = () => api.post('/auth/logout');

export const getMe = () => api.get('/auth/me').then((res) => res.data.data.user);
