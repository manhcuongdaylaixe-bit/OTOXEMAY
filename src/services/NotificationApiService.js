import axiosClient from './axiosClient';
import {API_ENDPOINTS} from '../config/api';

class NotificationApiService {
  async getNotifications(page = 1, limit = 20) {
    try {
      const response = await axiosClient.get(API_ENDPOINTS.NOTIFICATIONS.LIST, {
        params: {page, limit},
      });
      return response.data.data || [];
    } catch (error) {
      console.error('Get notifications error:', error.response?.data || error.message);
      return [];
    }
  }

  async getUnreadCount() {
    try {
      const response = await axiosClient.get(API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT);
      return response.data.data?.count || 0;
    } catch (error) {
      console.error('Get unread count error:', error.response?.data || error.message);
      return 0;
    }
  }

  async markAsRead(notificationId) {
    try {
      const response = await axiosClient.put(
        `${API_ENDPOINTS.NOTIFICATIONS.MARK_READ}/${notificationId}`,
        { isRead: true }
      );
      return response.data;
    } catch (error) {
      console.error('Mark notification as read error:', error.response?.data || error.message);
      throw error;
    }
  }

  async markAllAsRead() {
    try {
      const response = await axiosClient.put(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ);
      return response.data;
    } catch (error) {
      console.error('Mark all notifications as read error:', error.response?.data || error.message);
      throw error;
    }
  }

  async deleteNotification(notificationId) {
    try {
      const response = await axiosClient.delete(
        `${API_ENDPOINTS.NOTIFICATIONS.DELETE}/${notificationId}`,
      );
      return response.data;
    } catch (error) {
      console.error('Delete notification error:', error.response?.data || error.message);
      throw error;
    }
  }
}

export default new NotificationApiService();
