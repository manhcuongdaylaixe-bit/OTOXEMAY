import { USER_ROLES } from "@utils/constants";

// Role permissions mapping
export const ROLE_PERMISSIONS = {
  [USER_ROLES.STUDENT]: [
    'take_exams',
    'view_progress', 
    'course_materials',
    'view_profile',
    'update_profile'
  ],
  [USER_ROLES.TEACHER]: [
    'manage_students',
    'create_exams',
    'view_reports',
    'grade_exams',
    'view_profile',
    'update_profile',
    'course_materials'
  ],
  [USER_ROLES.ADMIN]: [
    'manage_all_users',
    'manage_teachers',
    'manage_students', 
    'create_courses',
    'system_settings',
    'view_analytics',
    'view_reports',
    'create_exams',
    'grade_exams',
    'view_profile',
    'update_profile'
  ]
};

// Role display names for UI
export const ROLE_DISPLAY_NAMES = {
  [USER_ROLES.STUDENT]: 'Học viên',
  [USER_ROLES.TEACHER]: 'Giáo viên', 
  [USER_ROLES.ADMIN]: 'Quản trị viên'
};

// Dashboard navigation config by role
export const ROLE_NAVIGATION_CONFIG = {
  [USER_ROLES.STUDENT]: {
    mainTabs: ['Dashboard', 'Courses', 'Exams', 'Progress', 'Profile'],
    features: ['take_exams', 'view_progress', 'course_materials'],
    restrictions: ['cannot_manage_users', 'cannot_create_courses']
  },
  [USER_ROLES.TEACHER]: {
    mainTabs: ['Dashboard', 'Students', 'Courses', 'Exams', 'Reports', 'Profile'],
    features: ['manage_students', 'create_exams', 'view_reports', 'grade_exams'],
    restrictions: ['cannot_manage_teachers', 'cannot_delete_courses']
  },
  [USER_ROLES.ADMIN]: {
    mainTabs: ['Dashboard', 'Users', 'Teachers', 'Students', 'Courses', 'Reports', 'Settings'],
    features: ['manage_all_users', 'create_courses', 'system_settings', 'view_analytics'],
    restrictions: []
  }
};

// Helper functions
export const isValidRole = (role) => {
  return Object.values(USER_ROLES).includes(role);
};

export const hasPermission = (userRole, permission) => {
  if (!isValidRole(userRole)) return false;
  return ROLE_PERMISSIONS[userRole]?.includes(permission) || false;
};

export const getRoleDisplayName = (role) => {
  return ROLE_DISPLAY_NAMES[role] || 'Không xác định';
};

export const getNavigationConfig = (role) => {
  return ROLE_NAVIGATION_CONFIG[role] || ROLE_NAVIGATION_CONFIG[USER_ROLES.STUDENT];
};
