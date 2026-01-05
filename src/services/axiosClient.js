import axios from 'axios';
import {storage, AUTH_TOKEN_KEY} from '../storage';
import NetworkService from '@utils/networkService';

const API_BASE_URL = 'https://api-gbolvf6r3q-as.a.run.app';

/**
 * Axios instance cho các API cần authentication (có Authorization header)
 * Tự động thêm token vào request interceptor
 * SẼ SHOW MODAL khi mất mạng
 */
const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: check network và thêm token vào header
axiosClient.interceptors.request.use(
  async config => {
    // Check network trước khi call API (show modal khi mất mạng)
    await NetworkService.requireNetwork(true);
    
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
 * SẼ SHOW MODAL khi mất mạng
 */
const axiosAuthClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor cho axiosAuthClient: check network
axiosAuthClient.interceptors.request.use(
  async config => {
    // Check network trước khi call API (show modal khi mất mạng)
    await NetworkService.requireNetwork(true);
    return config;
  },
  error => Promise.reject(error),
);

/**
 * Axios instance cho các API call background (silent mode)
 * KHÔNG SHOW MODAL khi mất mạng - chỉ throw error
 * Dùng cho: refreshSubscription, updateFcmToken, các API auto-call
 */
const axiosSilentClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor cho axiosSilentClient: check network SILENTLY
axiosSilentClient.interceptors.request.use(
  async config => {
    // Check network nhưng KHÔNG show modal và KHÔNG throw error
    try {
      await NetworkService.requireNetwork(false);
    } catch (networkError) {
      // Bỏ qua lỗi mạng, để request fail tự nhiên với timeout
      // Điều này tránh crash khi app resume từ background
      console.log('Silent client: No network, request will fail gracefully');
      return Promise.reject(networkError);
    }
    
    const token = storage.getString(AUTH_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error),
);

// Response interceptor: xử lý lỗi 401 (token hết hạn)
axiosSilentClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      storage.delete(AUTH_TOKEN_KEY);
    }
    return Promise.reject(error);
  },
);

export {axiosClient, axiosAuthClient, axiosSilentClient};
export default axiosClient;
