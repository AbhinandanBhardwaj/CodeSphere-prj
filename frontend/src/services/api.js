import axios from 'axios';

// Shared Axios instance configured to send Express session cookies with every request.
// During local development, Vite proxies `/api/*` requests to the backend on port 5000.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
});

/**
 * Extracts a user-friendly error message from an Axios error response.
 */
export function getApiError(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message || error?.message || fallback;
}

export default api;
