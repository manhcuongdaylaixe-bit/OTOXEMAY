// --- Bảng màu ---
export const COLORS = {
  bluePrimary: '#4A90E2',
  primary: 'red', // Xanh dương làm màu chính
  primaryLight: '#A8D8FF', // Xanh dương nhạt hơn cho trạng thái disabled
  white: '#FFFFFF',
  lightGray: '#FFFFFF', // Nền chính
  mediumGray: '#E2E8F0', // Viền hoặc nền không chọn
  darkGray: '#A0AEC0', // Text phụ hoặc icon không chọn
  textPrimary: '#1A202C', // Text chính (đen xám)
  textSecondary: '#4A5568', // Text phụ (xám đậm)
  textOnPrimary: '#FFFFFF', // Text trên nền màu chính (trắng)

  mainTabExamRed: 'rgba(181, 30, 47, 1)',
  mainTabExamRedBorderColor: 'rgba(181, 30, 47, 0.5)',
  mainTabExamGrayBorderColor: 'rgba(232, 232, 232, 1)',
};

export const COLORS_EXAM = {
  PASS: '#32D74B',
  FAIL: 'red',
  PENDING: 'rgb(223, 182, 22)',
};

export const BOTTOM_HEIGHT = 20;
export const BOTTOM_HEIGHT_PADDING = 60;
export const NAV_BAR_HEIGHT = 58; // 38 icon + 10*2 paddingVertical
export const RANDOM_ID = 'random';

export const TAB_NAME = {
  COURSE: 'course',
  LOOKUP: 'lookup',
  EXAM: 'exam',
  SCHEDULE: 'schedule',
  SETTING: 'setting',
};

export const EXAM_STATUS = {
  NONE: 'none',
  PROGRESS: 'progress',
  PENDING: 'pending',
  PASS: 'pass',
  FAIL: 'fail',
};

export const EXAM_STATUS_MAP = {
  pass: 'ĐẠT',
  fail: 'TRƯỢT',
};

export const STATUS_FILTER = {
  ALL: 'all',
  CORRECT: 'correct',
  WRONG: 'wrong',
  UNANSWER: 'unanswer',
};

export const TOAST_STATUS = {
  SUCCESS: 'success',
  ERROR: 'error',
  INFO: 'info',
};
