import {axiosAuthClient} from './axiosClient';

/**
 * NotificationApiService - Call API lấy notifications cho admin/teacher
 */
class NotificationApiService {
  /**
   * Lấy danh sách notifications của user hiện tại
   * @returns {Promise<Array>}
   */
  async getNotifications() {
    try {
      // TODO: Thay đổi endpoint khi backend ready
      const response = await axiosAuthClient.get('/notifications');
      return response.data.data || [];
    } catch (error) {
      console.error('Get notifications error:', error.response?.data || error.message);
      // Return empty array if API fails
      return [];
    }
  }

  /**
   * Đánh dấu notification đã đọc
   * @param {string} notificationId
   * @returns {Promise<Object>}
   */
  async markAsRead(notificationId) {
    try {
      const response = await axiosAuthClient.put(`/notifications/${notificationId}/read`);
      return response.data;
    } catch (error) {
      console.error('Mark notification as read error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Đánh dấu tất cả notifications đã đọc
   * @returns {Promise<Object>}
   */
  async markAllAsRead() {
    try {
      const response = await axiosAuthClient.put('/notifications/read-all');
      return response.data;
    } catch (error) {
      console.error('Mark all notifications as read error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Xóa notification
   * @param {string} notificationId
   * @returns {Promise<Object>}
   */
  async deleteNotification(notificationId) {
    try {
      const response = await axiosAuthClient.delete(`/notifications/${notificationId}`);
      return response.data;
    } catch (error) {
      console.error('Delete notification error:', error.response?.data || error.message);
      throw error;
    }
  }
}

export default new NotificationApiService();
