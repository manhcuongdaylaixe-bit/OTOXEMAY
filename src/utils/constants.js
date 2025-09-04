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

export const USER_TYPES = {
  STUDENT: 'Student',
  ADMIN: 'Admin',
  TEACHER: 'Teacher',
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

// --- Sound Files Map ---
export const SOUND_FILES = {
  XUAT_PHAT_1: {
    name: 'Xuất phát 1',
    file: '1_XuatPhat-1.mp4',
    description: 'Âm thanh hướng dẫn xuất phát'
  },
  NGUOI_DI_BO: {
    name: 'Người đi bộ',
    file: '2_NguoiDiBo.mp4',
    description: 'Âm thanh cảnh báo người đi bộ'
  },
  NGANG_DOC: {
    name: 'Ngang dọc',
    file: '3_Ngangdoc.mp4',
    description: 'Âm thanh hướng dẫn ngang dọc'
  },
  VACH_VA_VUONG_GOC: {
    name: 'Vạch và vuông góc',
    file: '4_VachVaVuongGoc.mp4',
    description: 'Âm thanh hướng dẫn vạch và vuông góc'
  },
  NGA_4_1: {
    name: 'Ngã 4 - Phần 1',
    file: '5_Nga4_1.mp4',
    description: 'Âm thanh hướng dẫn ngã 4 phần 1'
  },
  NGA_4_2: {
    name: 'Ngã 4 - Phần 2',
    file: '5_Nga4_2.mp4',
    description: 'Âm thanh hướng dẫn ngã 4 phần 2'
  },
  NGA_4_3: {
    name: 'Ngã 4 - Phần 3',
    file: '5_Nga4_3.mp4',
    description: 'Âm thanh hướng dẫn ngã 4 phần 3'
  },
  NGA_4_4: {
    name: 'Ngã 4 - Phần 4',
    file: '5_Nga4_4.mp4',
    description: 'Âm thanh hướng dẫn ngã 4 phần 4'
  },
  DUONG_VONG: {
    name: 'Đường vòng',
    file: '6_DuongVong.mp4',
    description: 'Âm thanh hướng dẫn đường vòng'
  },
  GHEP_DOC: {
    name: 'Ghép dọc',
    file: '7_GhepDoc.mp4',
    description: 'Âm thanh hướng dẫn ghép dọc'
  },
  DUONG_SAT: {
    name: 'Đường sắt',
    file: '8_DuongSat.mp4',
    description: 'Âm thanh cảnh báo đường sắt'
  },
  THAY_DOI_SO: {
    name: 'Thay đổi số',
    file: '9_ThaydoiSo.mp4',
    description: 'Âm thanh hướng dẫn thay đổi số'
  },
  GHEP_NGANG: {
    name: 'Ghép ngang',
    file: '10_GhepNgang.mp4',
    description: 'Âm thanh hướng dẫn ghép ngang'
  },
  KET_THUC: {
    name: 'Kết thúc',
    file: '11_KetThuc.mp4',
    description: 'Âm thanh kết thúc bài thi'
  },
  CHUA_DEN_VT: {
    name: 'Chưa đến vị trí',
    file: 'ChuaDenVT.mp4',
    description: 'Âm thanh thông báo chưa đến vị trí'
  },
  CHUC_MUNG: {
    name: 'Chúc mừng',
    file: 'ChucMung.mp4',
    description: 'Âm thanh chúc mừng'
  },
  KHAN_CAP: {
    name: 'Khẩn cấp',
    file: 'KhanCap.mp4',
    description: 'Âm thanh cảnh báo khẩn cấp'
  },
  KHONG_XI_NHAN: {
    name: 'Không Xi Nhan',
    file: 'KhongXiNhan.mp4',
    description: 'Âm thanh thông báo không xi nhan'
  },
  NHAN_BAI: {
    name: 'Nhận bài',
    file: 'NhanBai.mp4',
    description: 'Âm thanh thông báo nhận bài'
  },
  TINH_BAI: {
    name: 'Tính bài',
    file: 'TinhBai.mp4',
    description: 'Âm thanh thông báo tính bài'
  }
};

// Helper functions for sound management
export const getAllSounds = () => {
  return Object.values(SOUND_FILES);
};

export const getSoundByName = (fileName) => {
  return Object.values(SOUND_FILES).find(sound => sound.file === fileName);
};
