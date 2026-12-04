import axios from 'axios';

// One shared Axios instance for every API call.
// baseURL "/api" is relative: Vite's proxy (vite.config.js) forwards it to the ASP.NET Core API.
const axiosClient = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

export const TOKEN_KEY = 'token';
export const LOGOUT_EVENT = 'auth:logout';

// REQUEST INTERCEPTOR: runs before EVERY request and adds the JWT automatically.
export function attachToken(config) {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}

// RESPONSE INTERCEPTOR (error side): runs when a request fails.
// 401 = token missing/expired -> forget the token and tell the app to log out
// (AuthContext listens for LOGOUT_EVENT and the router then shows /login).
// A 401 from /auth/login only means "wrong password", so it is left alone.
export function handleAuthError(error) {
  const url = error.config?.url || '';
  if (error.response?.status === 401 && !url.startsWith('/auth/')) {
    localStorage.removeItem(TOKEN_KEY);
    window.dispatchEvent(new Event(LOGOUT_EVENT));
  }
  return Promise.reject(error); // keep the error flowing to the caller
}

axiosClient.interceptors.request.use(attachToken);
axiosClient.interceptors.response.use((response) => response, handleAuthError);

export default axiosClient;
