import axiosClient from './axiosClient';
import {API_ENDPOINTS} from '../config/api';

class AdminApiService {
  async getDashboard() {
    const response = await axiosClient.get(API_ENDPOINTS.ADMIN.DASHBOARD);
    return response.data;
  }

  async getStudents(page = 1, limit = 20, search = '') {
    const response = await axiosClient.get(API_ENDPOINTS.ADMIN.STUDENTS, {
      params: {page, limit, search},
    });
    return response.data;
  }

  async getTeachers(page = 1, limit = 20, search = '', status = '') {
    const response = await axiosClient.get(API_ENDPOINTS.ADMIN.TEACHERS, {
      params: {page, limit, search, status},
    });
    return response.data;
  }

  async getPendingTeachers(page = 1, limit = 10) {
    const response = await axiosClient.get(
      API_ENDPOINTS.ADMIN.PENDING_TEACHERS,
      {params: {page, limit}},
    );
    return response.data;
  }

  async approveTeacher(userId) {
    const response = await axiosClient.post(
      `${API_ENDPOINTS.ADMIN.APPROVE_TEACHER}/${userId}`,
    );
    return response.data;
  }

  async rejectTeacher(userId, reason = '') {
    const response = await axiosClient.post(
      `${API_ENDPOINTS.ADMIN.REJECT_TEACHER}/${userId}`,
      {reason},
    );
    return response.data;
  }

  async extendSubscription(userId, durationDays) {
    const response = await axiosClient.post(
      `${API_ENDPOINTS.ADMIN.EXTEND_SUBSCRIPTION}/${userId}`,
      {durationDays},
    );
    return response.data;
  }

  async getUsers(page = 1, limit = 10, role = '', status = '') {
    const response = await axiosClient.get(API_ENDPOINTS.ADMIN.USERS, {
      params: {page, limit, role, status},
    });
    return response.data;
  }

  async updateUserStatus(userId, status) {
    const response = await axiosClient.put(
      `${API_ENDPOINTS.ADMIN.UPDATE_USER_STATUS}/${userId}/status`,
      {status},
    );
    return response.data;
  }

  async resetPassword(userId, newPassword = null) {
    const response = await axiosClient.post(
      `${API_ENDPOINTS.ADMIN.RESET_PASSWORD}/${userId}/reset-password`,
      newPassword ? {newPassword} : {},
    );
    return response.data;
  }

  async sendNotification(title, message, userId = null, type = 'info') {
    const response = await axiosClient.post(
      API_ENDPOINTS.ADMIN.SEND_NOTIFICATION,
      {title, message, userId, type},
    );
    return response.data;
  }

  async getStats() {
    const response = await axiosClient.get(API_ENDPOINTS.ADMIN.STATS);
    return response.data;
  }

  async updateFcmToken(fcmToken) {
    const response = await axiosClient.put(API_ENDPOINTS.AUTH.FCM_TOKEN, {
      fcmToken,
    });
    return response.data;
  }

  async removeFcmToken() {
    const response = await axiosClient.delete(API_ENDPOINTS.AUTH.FCM_TOKEN);
    return response.data;
  }
}

export default new AdminApiService();
