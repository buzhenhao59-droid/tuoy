import axios from 'axios';

const service = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

service.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem('access_token');
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {}
    return config;
  },
  (error) => Promise.reject(error),
);

service.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      try {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
      } catch {}
      const portalLogin = String(import.meta.env.VITE_PORTAL_ERP_LOGIN_URL || 'http://127.0.0.1:8000/logins');
      const redirect = encodeURIComponent(window.location.href);
      window.location.href = `${portalLogin}?redirect=${redirect}`;
      return Promise.reject(error);
    }
    return Promise.reject(error);
  },
);

export default service;

