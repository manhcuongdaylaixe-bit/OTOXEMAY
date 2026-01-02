/**
 * Teacher API Service
 * Handles teacher-specific API calls
 */

import axiosClient from './axiosClient';

class TeacherApiService {
  /**
   * Get teacher dashboard statistics
   * @returns {Promise<{totalStudents: number, completedStudents: number, sessionsThisWeek: number, totalPlannedSessions: number}>}
   */
  async getDashboard() {
    const response = await axiosClient.get('/teacher/dashboard');
    return response.data;
  }

  /**
   * Get list of students linked to this teacher
   * @returns {Promise<Array>}
   */
  async getStudents() {
    const response = await axiosClient.get('/teacher/students');
    return response.data;
  }

  /**
   * Get today's schedule
   * @returns {Promise<Array>}
   */
  async getTodaySchedule() {
    const response = await axiosClient.get('/teacher/schedule/today');
    return response.data;
  }

  /**
   * Create a new session
   * @param {Object} sessionData - { studentId, date, timeSlot, startTime, licenseType }
   * @returns {Promise<Object>}
   */
  async createSession(sessionData) {
    const response = await axiosClient.post('/teacher/sessions', sessionData);
    return response.data;
  }

  /**
   * Update session status
   * @param {string} sessionId 
   * @param {Object} updateData - { status, kmDriven?, notes? }
   * @returns {Promise<Object>}
   */
  async updateSessionStatus(sessionId, updateData) {
    const response = await axiosClient.put(`/teacher/sessions/${sessionId}/status`, updateData);
    return response.data;
  }

  /**
   * Mark student as completed
   * @param {string} studentId 
   * @returns {Promise<Object>}
   */
  async markStudentCompleted(studentId) {
    const response = await axiosClient.put(`/teacher/students/${studentId}/complete`);
    return response.data;
  }
}

export default new TeacherApiService();
