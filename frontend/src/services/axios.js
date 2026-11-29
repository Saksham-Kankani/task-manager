// One axios instance for the whole app
import axios from 'axios';

const TOKEN_KEY = 'token';

// VITE_API_URL = full API URL (e.g. http://localhost:5000/api)
// VITE_API_HOST = only the backend's host name (set automatically on Render)
function getApiUrl() {
  const { VITE_API_URL, VITE_API_HOST } = import.meta.env;
  if (VITE_API_URL) return VITE_API_URL;
  if (VITE_API_HOST) return `https://${VITE_API_HOST}/api`;
  return 'http://localhost:5000/api';
}

const api = axios.create({
  baseURL: getApiUrl(),
  headers: { 'Content-Type': 'application/json' },
});

// Attach the JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token expired, clear it and send the user to the login page
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith('/auth/login');
    if (error.response?.status === 401 && !isAuthCall && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Turns any API error into a readable message
export function getErrorMessage(error) {
  const data = error.response?.data;
  if (data?.errors?.length) return data.errors.map((e) => e.message).join('. ');
  if (data?.message) return data.message;
  if (error.request && !error.response) return 'Cannot reach the server. Is the backend running?';
  return 'Something went wrong. Please try again.';
}

export { TOKEN_KEY };
export default api;
