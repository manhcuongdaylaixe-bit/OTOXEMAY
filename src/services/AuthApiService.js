import {axiosAuthClient, axiosSilentClient} from './axiosClient';
import {storage, AUTH_TOKEN_KEY, USER_DATA_KEY, USER_ROLE_KEY, SUBSCRIPTION_DATA_KEY, DEVICE_ID_KEY} from '../storage';
import {API_ENDPOINTS} from '../config/api';
import {USER_ROLES} from '@utils/constants';
import axiosClient from './axiosClient';
import {Platform} from 'react-native';
import {v4 as uuidv4} from 'uuid';

/**
 * AuthService - Xử lý authentication qua backend API
 * Quản lý login, register, logout
 */
class AuthApiService {
  /**
   * Đăng ký tài khoản mới
   * @param {Object} data - {fullName, phoneNumber, password, confirmPassword, accountType, birthYear?, province?, district?}
   * @returns {Promise<{token, user}>}
   */
  async register(data) {
    try {
      const payload = {
        name: data.fullName,
        phone: data.phoneNumber,
        password: data.password,
        role: data.accountType,
        // Teacher-specific fields
        ...(data.accountType === USER_ROLES.TEACHER && {
          yearOfBirth: data.birthYear,
          teachingArea: `${data.province}, ${data.district}`,
        }),
      };
      console.log('payload :>> ', payload);
      const response = await axiosAuthClient.post(
        API_ENDPOINTS.AUTH.REGISTER,
        payload,
      );

      const {token, user} = response.data.data;
    //   // Lưu token vào storage
    //   if (token) {
    //     storage.set(AUTH_TOKEN_KEY, token);
    //   }

    //   // Lưu user data vào storage
    //   if (user) {
    //     storage.set(USER_DATA_KEY, JSON.stringify(user));
    //   }

      return response;
    } catch (error) {
      // console.error('Register error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Đăng nhập với số điện thoại và mật khẩu
   * @param {string} phoneNumber - Số điện thoại
   * @param {string} password - Mật khẩu
   * @returns {Promise<{token, user, subscription}>}
   */
  async login(phoneNumber, password) {
    try {
      const response = await axiosAuthClient.post(API_ENDPOINTS.AUTH.LOGIN, {
        phone: phoneNumber,
        password,
      });

      console.log('API Response:', response);

      const {token, user, subscription} = response.data.data;

      console.log('Extracted from response.data:', {token, user, subscription});

      // Lưu token vào storage
      if (token) {
        storage.set(AUTH_TOKEN_KEY, token);
      }

      // Lưu user data vào storage
      if (user) {
        storage.set(USER_DATA_KEY, JSON.stringify(user));
      }

      // Lưu role vào storage
      if (user?.role) {
        storage.set(USER_ROLE_KEY, user.role);
      }

      // Lưu subscription data vào storage (chỉ cho teacher)
      if (subscription && user?.role === 'teacher') {
        storage.set(SUBSCRIPTION_DATA_KEY, JSON.stringify(subscription));
      }

      return {token, user, subscription};
    } catch (error) {
      // console.error('Login error:', error.response?.data);
      throw error.response?.data;
    }
  }

  /**
   * Quên mật khẩu - Kiểm tra SĐT và lấy thông tin liên hệ Admin
   * @param {string} phoneNumber - Số điện thoại đã đăng ký
   * @returns {Promise<{success, message, data}>}
   */
  async forgotPassword(phoneNumber) {
    try {
      const response = await axiosAuthClient.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
        phone: phoneNumber,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  /**
   * Đổi mật khẩu cho user đã đăng nhập
   * @param {string} currentPassword - Mật khẩu hiện tại
   * @param {string} newPassword - Mật khẩu mới
   * @returns {Promise<{success, message}>}
   */
  async changePassword(currentPassword, newPassword) {
    try {
      const response = await axiosClient.put(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, {
        currentPassword,
        newPassword,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  /**
   * Lấy thông tin user hiện tại với subscription realtime
   * Dùng axiosSilentClient vì có thể được gọi background (refreshSubscription)
   * @param {boolean} silent - true = không show modal khi mất mạng (default: false)
   * @returns {Promise<{user, subscription}>}
   */
  async getCurrentUserWithSubscription(silent = false) {
    try {
      const client = silent ? axiosSilentClient : axiosClient;
      const response = await client.get(API_ENDPOINTS.AUTH.ME);
      const {user, subscription} = response.data.data;

      // Lưu user data vào storage
      if (user) {
        storage.set(USER_DATA_KEY, JSON.stringify(user));
      }

      // Lưu subscription data vào storage (chỉ cho teacher)
      if (subscription && user?.role === 'teacher') {
        storage.set(SUBSCRIPTION_DATA_KEY, JSON.stringify(subscription));
      }

      return {user, subscription};
    } catch (error) {
      const errorData = error.response?.data || error.message || 'Network error';
      console.error('Get current user error:', errorData);
      throw error.response?.data || error;
    }
  }

  /**
   * Đăng xuất
   */
  async logout() {
    try {
      // Remove FCM token from backend
      await this.removeFcmToken();

      // Xóa token và user data từ storage
      storage.delete(AUTH_TOKEN_KEY);
      storage.delete(USER_DATA_KEY);
      storage.delete(USER_ROLE_KEY);
      storage.delete(SUBSCRIPTION_DATA_KEY);

      return {success: true};
    } catch (error) {
      console.error('Logout error:', error);
      // Vẫn xóa data local kể cả khi API gọi thất bại
      storage.delete(AUTH_TOKEN_KEY);
      storage.delete(USER_DATA_KEY);
      storage.delete(USER_ROLE_KEY);
      storage.delete(SUBSCRIPTION_DATA_KEY);
      throw error;
    }
  }

  /**
   * Lấy token hiện tại từ storage
   * @returns {string|null}
   */
  getToken() {
    return storage.getString(AUTH_TOKEN_KEY);
  }

  /**
   * Kiểm tra người dùng đã authenticate chưa
   * @returns {boolean}
   */
  isAuthenticated() {
    return !!this.getToken();
  }

  /**
   * Lấy user data hiện tại từ storage
   * @returns {Object|null}
   */
  getCurrentUser() {
    try {
      const userData = storage.getString(USER_DATA_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error parsing user data:', error);
      return null;
    }
  }

  /**
   * Get or generate device ID (persisted across app reinstalls if possible)
   * @returns {string}
   */
  getDeviceId() {
    let deviceId = storage.getString(DEVICE_ID_KEY);
    if (!deviceId) {
      deviceId = uuidv4();
      storage.set(DEVICE_ID_KEY, deviceId);
    }
    return deviceId;
  }

  /**
   * Cập nhật FCM token lên backend (đăng ký device)
   * Dùng axiosSilentClient vì được gọi background sau login
   * @param {string} fcmToken - FCM token
   * @returns {Promise<{success: boolean}>}
   */
  async updateFcmToken(fcmToken) {
    try {
      if (!fcmToken) {
        console.log('No FCM token provided, skipping update');
        return {success: false};
      }

      const deviceId = this.getDeviceId();
      const platform = Platform.OS;

      const response = await axiosSilentClient.put(API_ENDPOINTS.AUTH.FCM_TOKEN, {
        fcmToken,
        deviceId,
        platform,
      });

      console.log('Device registered successfully on backend');
      return response.data;
    } catch (error) {
      console.error('Failed to register device on backend:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Xóa FCM token khỏi backend (khi logout)
   * Dùng axiosSilentClient vì được gọi khi logout (không cần show modal)
   * @returns {Promise<{success: boolean}>}
   */
  async removeFcmToken() {
    try {
      const deviceId = this.getDeviceId();
      const response = await axiosSilentClient.delete(`${API_ENDPOINTS.AUTH.FCM_TOKEN}?deviceId=${deviceId}`);
      console.log('Device removed from backend');
      return response.data;
    } catch (error) {
      console.error('Failed to remove device from backend:', error.response?.data || error.message);
      // Don't throw error on logout - we still want to logout locally
      return {success: false};
    }
  }

  /**
   * Xóa tài khoản người dùng hiện tại
   * Dùng axiosSilentClient vì đã xóa FCM token trước, có thể token hết valid
   * @param {string} userId - ID của user cần xóa
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async deleteAccount(userId) {
    try {
      const response = await axiosClient.delete(`${API_ENDPOINTS.USERS.DETAIL}/${userId}`);
      console.log('Account deleted successfully');
      return response.data;
    } catch (error) {
      console.error('Failed to delete account:', error.response?.data || error.message);
      throw error;
    }
  }
}

export default new AuthApiService();
