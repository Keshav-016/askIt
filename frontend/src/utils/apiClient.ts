import axios from 'axios';

// Create axios instance with base configuration
const apiClient = axios.create({
  baseURL: 'http://localhost:3000/api',
  timeout: 60000, // Default timeout for normal API calls
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // You can add auth tokens here if needed
    // config.headers.Authorization = `Bearer ${token}`;
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  },
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('Response Error:', error.response?.status, error.message);

    // Handle common errors
    if (error.response?.status === 500) {
      console.error('Server Error - Please try again later');
    } else if (error.response?.status === 400) {
      console.error('Bad Request - Please check your input');
    } else if (error.code === 'ECONNABORTED') {
      console.error('Request Timeout - AI is taking too long to respond');
    }

    return Promise.reject(error);
  },
);

export default apiClient;
