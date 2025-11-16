import axios from 'axios';
import {storage, AUTH_TOKEN_KEY} from '../storage';

const API_BASE_URL = 'https://api-gbolvf6r3q-as.a.run.app';

/**
 * Axios instance cho các API cần authentication (có Authorization header)
 * Tự động thêm token vào request interceptor
 */
const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: thêm token vào header
axiosClient.interceptors.request.use(
  config => {
    const token = storage.getString(AUTH_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error),
);

// Response interceptor: xử lý lỗi 401 (token hết hạn)
axiosClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Token hết hạn - xóa token và có thể redirect đến login
      storage.delete(AUTH_TOKEN_KEY);
      // TODO: Emit event hoặc dispatch action để redirect đến LoginScreen
    }
    return Promise.reject(error);
  },
);

/**
 * Axios instance cho các API không cần authentication (login, register)
 * Không set Authorization header
 */
const axiosAuthClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export {axiosClient, axiosAuthClient};
export default axiosClient;
