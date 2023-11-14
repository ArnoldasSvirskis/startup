import axios from 'axios';

const isDev = import.meta.env.DEV;

// In dev → leave baseURL empty (Vite proxy will forward /v1, /api)
// In prod → use real backend API (must be set in .env.production)
const axiosInstance = axios.create({
  baseURL: isDev ? '' : import.meta.env.VITE_API_URL || '/v1',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': '1',
  },
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        throw new Error('Request timed out. Please check if the backend service is running.');
      }
      if (error.response) {
        throw new Error(
          `Server error: ${error.response.status} - ${
            error.response.data?.message || error.message
          }`
        );
      }
      if (error.request) {
        throw new Error('No response from server. Please check if the backend service is running.');
      }
    }
    throw error;
  }
);

export default axiosInstance;
