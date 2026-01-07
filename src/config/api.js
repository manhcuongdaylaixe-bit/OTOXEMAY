/**
 * API Configuration
 * Tập trung tất cả API endpoints ở đây
 */

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me',
    FCM_TOKEN: '/auth/fcm-token',
    FORGOT_PASSWORD: '/auth/forgot-password',
    CHANGE_PASSWORD: '/auth/change-password',
  },
  USERS: {
    LIST: '/users',
    DETAIL: '/users', // + /:id
  },
  NOTIFICATIONS: {
    LIST: '/notifications',
    UNREAD_COUNT: '/notifications/unread/count',
    MARK_READ: '/notifications', // + /:id
    MARK_ALL_READ: '/notifications/mark-all-read',
    DELETE: '/notifications', // + /:id
  },
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    STUDENTS: '/admin/students',
    TEACHERS: '/admin/teachers',
    PENDING_TEACHERS: '/admin/pending-teachers',
    APPROVE_TEACHER: '/admin/approve-teacher', // + /:userId
    REJECT_TEACHER: '/admin/reject-teacher', // + /:userId
    EXTEND_SUBSCRIPTION: '/admin/renew-subscription', // + /:userId
    USERS: '/admin/users',
    UPDATE_USER_STATUS: '/admin/users', // + /:userId/status
    RESET_PASSWORD: '/admin/users', // + /:userId/reset-password
    SEND_NOTIFICATION: '/admin/send-notification',
    STATS: '/admin/stats',
  },
};

export const API_BASE_URL = 'https://api-gbolvf6r3q-as.a.run.app';
