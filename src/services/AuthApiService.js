import {axiosAuthClient} from './axiosClient';
import {storage, AUTH_TOKEN_KEY, USER_DATA_KEY, USER_ROLE_KEY} from '../storage';
import {API_ENDPOINTS} from '../config/api';
import {USER_ROLES} from '@utils/constants';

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
   * @returns {Promise<{token, user}>}
   */
  async login(phoneNumber, password) {
    try {
      const response = await axiosAuthClient.post(API_ENDPOINTS.AUTH.LOGIN, {
        phone: phoneNumber,
        password,
      });

      console.log('API Response:', response);

      const {token, user} = response.data.data;

      console.log('Extracted from response.data:', {token, user});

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

      return {token, user};
    } catch (error) {
      // console.error('Login error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Đăng xuất
   */
  async logout() {
    try {
      // Có thể gọi backend logout endpoint nếu cần
      // await axiosClient.post('/auth/logout');

      // Xóa token và user data từ storage
      storage.delete(AUTH_TOKEN_KEY);
      storage.delete(USER_DATA_KEY);
      storage.delete(USER_ROLE_KEY);

      return {success: true};
    } catch (error) {
      console.error('Logout error:', error);
      // Vẫn xóa data local kể cả khi API gọi thất bại
      storage.delete(AUTH_TOKEN_KEY);
      storage.delete(USER_DATA_KEY);
      storage.delete(USER_ROLE_KEY);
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
}

export default new AuthApiService();
