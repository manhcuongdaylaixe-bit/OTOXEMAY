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

export const COLLECTIONS = {
  USERS: 'users',
};

export const USER_ROLES = {
  STUDENT: 'student',
  TEACHER: 'teacher',
  ADMIN: 'admin',
};

export const ADMIN_PHONE = '0365666006';

export const USER_STATUS = {
  ACTIVE: 'active',
  PENDING: 'pending',
  BLOCKED: 'blocked',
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
  // Bài thi bắt đầu/kết thúc
  BAI_THI_BAT_DAU: {
    name: 'Bài thi sát hạch lái xe bắt đầu',
    file: 'bai_thi_sat_hach_lai_xe_bat_dau.wav',
    description: 'Thông báo bắt đầu bài thi'
  },
  TD_BAT_DAU_THI: {
    name: 'Bắt đầu thi',
    file: 'td_bat_dau_thi.wav',
    description: 'Hướng dẫn bắt đầu thi'
  },
  BT_KET_THUC: {
    name: 'Bài thi kết thúc',
    file: 'bt_ket_thuc.wav',
    description: 'Thông báo kết thúc bài thi'
  },
  
  // Kết quả thi
  BAN_DA_THI_TRUOT: {
    name: 'Bạn đã thi trượt',
    file: 'ban_da_thi_truot_ban_can_luyen_tap_them.wav',
    description: 'Thông báo thi trượt'
  },
  TD_BAN_DA_THI_DAT: {
    name: 'Bạn đã thi đạt',
    file: 'td_ban_da_thi_dat.wav',
    description: 'Thông báo thi đạt'
  },
  
  // Bài thi thực hành
  BT_DUNG_KHOI_HANH: {
    name: 'Dừng khởi hành xe ngang dọc',
    file: 'bt_dung_khoi_hanh_xe_ngang_doc.wav',
    description: 'Hướng dẫn dừng khởi hành xe'
  },
  BT_DUNG_XE_NGUOI_DI_BO: {
    name: 'Dừng xe nhường đường người đi bộ',
    file: 'bt_dung_xe_nhuong_duong_cho_nguoi_di_bo.wav',
    description: 'Hướng dẫn dừng xe nhường đường'
  },
  BT_DUONG_VONG: {
    name: 'Đường vòng vuông góc',
    file: 'bt_duong_vong_vuong_goc.wav',
    description: 'Hướng dẫn đi đường vòng'
  },
  BT_GHEP_XE_DOC: {
    name: 'Ghép xe dọc vào nơi đỗ',
    file: 'bt_ghep_xe_doc_vao_noi_do.wav',
    description: 'Hướng dẫn ghép xe dọc'
  },
  BT_GHEP_XE_NGANG: {
    name: 'Ghép xe ngang vào nơi đỗ',
    file: 'bt_ghep_xe_ngang_vao_noi_do.wav',
    description: 'Hướng dẫn ghép xe ngang'
  },
  BT_QUA_NGA_TU: {
    name: 'Qua ngã tư có tín hiệu điều khiển',
    file: 'bt_qua_nga_tu_co_tin_hieu_dieu_khien_giao_thong.wav',
    description: 'Hướng dẫn qua ngã tư'
  },
  BT_DUONG_SAT: {
    name: 'Tạm dừng ở chỗ có đường sắt',
    file: 'bt_tam_dung_o_cho_co_duong_sat_chay_qua.wav',
    description: 'Hướng dẫn dừng ở đường sắt'
  },
  BT_THAY_DOI_SO: {
    name: 'Thay đổi số trên đường bằng',
    file: 'bt_thay_doi_so_tren_duong_bang.wav',
    description: 'Hướng dẫn thay đổi số'
  },
  
  // Hướng dẫn tăng/giảm số
  TD_TANG_SO: {
    name: 'Tăng số tăng tốc độ',
    file: 'td_bt_tang_so_tang_toc_do.wav',
    description: 'Hướng dẫn tăng số'
  },
  TD_GIAM_SO: {
    name: 'Giảm số giảm tốc độ',
    file: 'td_bt_giamso_giamtocdo.wav',
    description: 'Hướng dẫn giảm số'
  },
  
  // Xi nhan
  TD_XI_NHAN_PHAI: {
    name: 'Không bật đèn xi nhan phải',
    file: 'td_khong_bat_den_xi_nhan_phai.wav',
    description: 'Thông báo thiếu xi nhan phải'
  },
  TD_XI_NHAN_TRAI: {
    name: 'Không bật đèn xi nhan trái',
    file: 'td_khong_bat_den_xi_nhan_trai.wav',
    description: 'Thông báo thiếu xi nhan trái'
  },
  KHONG_XI_NHAN_PHAI: {
    name: 'Không bật xi nhan phải',
    file: 'khong_bat_xi_nhan_phai.wav',
    description: 'Lỗi không xi nhan phải'
  },
  KHONG_XI_NHAN_TRAI: {
    name: 'Không bật xi nhan trái',
    file: 'khong_bat_xi_nhan_trai.wav',
    description: 'Lỗi không xi nhan trái'
  },
  KHONG_TAT_XI_NHAN: {
    name: 'Không tắt xi nhan',
    file: 'khong_tat_xi_nhan.wav',
    description: 'Lỗi không tắt xi nhan'
  },
  
  // Lỗi khác
  CHET_MAY: {
    name: 'Chết máy',
    file: 'chet_may.wav',
    description: 'Thông báo chết máy'
  },
  TANG_SO_SAI: {
    name: 'Tăng số sai',
    file: 'tang_so_sai.wav',
    description: 'Lỗi tăng số không đúng'
  },
  KHONG_DUNG_TOC_DO: {
    name: 'Không đạt tốc độ đúng quy định',
    file: 'khong_dat_toc_do_dung_quy_dinh.wav',
    description: 'Lỗi tốc độ không đúng'
  },
  TD_KHONG_TANG_SO: {
    name: 'Không tăng đúng số quy định',
    file: 'td_khong_tang_dung_so_quy_dinh.wav',
    description: 'Lỗi không tăng số đúng'
  },
  KHONG_TUAN_THU_KHAN_CAP: {
    name: 'Không tuân thủ tín hiệu khẩn cấp',
    file: 'khong_tuan_thu_dung_tin_hieu_khan_cap.wav',
    description: 'Lỗi không tuân thủ tín hiệu khẩn cấp'
  },
  
  // Vị trí
  DUNG_XE_CHUA_DUNG_VI_TRI: {
    name: 'Dừng xe chưa đúng vị trí',
    file: 'dung_xe_chua_dung_vi_tri.wav',
    description: 'Lỗi dừng xe sai vị trí'
  },
  GHEP_XE_CHUA_DUNG_VI_TRI: {
    name: 'Ghép xe chưa đúng vị trí',
    file: 'ghep_xe_chua_dung_vi_tri.wav',
    description: 'Lỗi ghép xe sai vị trí'
  },
  
  // Thời gian
  DA_QUA_30_GIAY: {
    name: 'Đã qua 30 giây',
    file: 'da_qua_30_giay.wav',
    description: 'Thông báo hết thời gian'
  },
  QUA_THOI_GIAN_MOT_BAI: {
    name: 'Quá thời gian một bài',
    file: 'qua_thoi_gian_mot_bai.wav',
    description: 'Lỗi quá thời gian bài thi'
  },
  QUA_TONG_THOI_GIAN: {
    name: 'Quá tổng thời gian',
    file: 'qua_tong_thoi_gian.wav',
    description: 'Lỗi quá tổng thời gian thi'
  },
};

// --- Danh sách bài thi Sa Hình ---
export const SA_HINH_EXAMS = [
  {
    id: 1,
    shortName: 'XP',
    name: 'Bài 1: Xuất phát',
    isActive: true,
    score: 100,
    status: 'completed',
    sounds: [
      SOUND_FILES.TD_BAT_DAU_THI,
      SOUND_FILES.TD_TANG_SO,
      SOUND_FILES.TD_XI_NHAN_PHAI,
    ]
  },
  {
    id: 2,
    shortName: 'ĐB',
    name: 'Bài 2: Dừng xe nhường đường cho người đi bộ',
    isActive: false,
    score: 0,
    status: 'pending',
    sounds: [
      SOUND_FILES.BT_DUNG_XE_NGUOI_DI_BO,
      SOUND_FILES.TD_GIAM_SO,
      SOUND_FILES.KHONG_XI_NHAN_TRAI,
    ]
  },
  {
    id: 3,
    shortName: 'DD',
    name: 'Bài 3: Dừng và khởi hành xe ngang dốc',
    isActive: false,
    score: 0,
    status: 'pending',
    sounds: [
      SOUND_FILES.BT_DUNG_KHOI_HANH,
      SOUND_FILES.CHET_MAY,
      SOUND_FILES.TD_TANG_SO,
    ]
  },
  {
    id: 4,
    shortName: 'VG',
    name: 'Bài 4: Qua vệt bánh xe và đường vòng vuông góc',
    isActive: false,
    score: 0,
    status: 'pending',
    sounds: [
      SOUND_FILES.BT_DUONG_VONG,
      SOUND_FILES.TD_XI_NHAN_PHAI,
      SOUND_FILES.TD_XI_NHAN_TRAI,
    ]
  },
  {
    id: 5,
    shortName: 'NT1',
    name: 'Bài 5: Qua ngã tư có tín hiệu điều khiển giao thông 1',
    isActive: false,
    score: 0,
    status: 'pending',
    sounds: [
      SOUND_FILES.BT_QUA_NGA_TU,
      SOUND_FILES.TD_TANG_SO,
      SOUND_FILES.TD_GIAM_SO,
    ]
  },
  {
    id: 6,
    shortName: 'QC',
    name: 'Bài 6: Qua đường vòng quanh co',
    isActive: false,
    score: 0,
    status: 'pending',
    sounds: [
      SOUND_FILES.BT_DUONG_VONG,
      SOUND_FILES.TD_XI_NHAN_TRAI,
      SOUND_FILES.KHONG_TAT_XI_NHAN,
    ]
  },
  {
    id: 7,
    shortName: 'NT2',
    name: 'Bài 7: Qua ngã tư có tín hiệu điều khiển giao thông 2',
    isActive: false,
    score: 0,
    status: 'pending',
    sounds: [
      SOUND_FILES.BT_QUA_NGA_TU,
      SOUND_FILES.KHONG_TUAN_THU_KHAN_CAP,
      SOUND_FILES.TD_GIAM_SO,
    ]
  },
  {
    id: 8,
    shortName: 'GXD',
    name: 'Bài 8: Ghép xe dọc vào nơi đỗ',
    isActive: false,
    score: 0,
    status: 'pending',
    sounds: [
      SOUND_FILES.BT_GHEP_XE_DOC,
      SOUND_FILES.GHEP_XE_CHUA_DUNG_VI_TRI,
      SOUND_FILES.TD_XI_NHAN_TRAI,
    ]
  },
  {
    id: 9,
    shortName: 'NT3',
    name: 'Bài 9: Qua ngã tư có tín hiệu điều khiển giao thông 3',
    isActive: false,
    score: 0,
    status: 'pending',
    sounds: [
      SOUND_FILES.BT_QUA_NGA_TU,
      SOUND_FILES.TD_TANG_SO,
      SOUND_FILES.KHONG_XI_NHAN_PHAI,
    ]
  },
  {
    id: 10,
    shortName: 'ĐS',
    name: 'Bài 10: Tạm dừng ở chỗ có đường sắt chạy qua',
    isActive: false,
    score: 0,
    status: 'pending',
    sounds: [
      SOUND_FILES.BT_DUONG_SAT,
      SOUND_FILES.DUNG_XE_CHUA_DUNG_VI_TRI,
      SOUND_FILES.DA_QUA_30_GIAY,
    ]
  },
  {
    id: 11,
    shortName: 'ĐSB',
    name: 'Bài 11: Thay đổi số trên đường bằng',
    isActive: false,
    score: 0,
    status: 'pending',
    sounds: [
      SOUND_FILES.BT_THAY_DOI_SO,
      SOUND_FILES.TD_TANG_SO,
      SOUND_FILES.TANG_SO_SAI,
    ]
  },
  {
    id: 12,
    shortName: 'GN',
    name: 'Bài 12: Ghép xe ngang vào nơi đỗ',
    isActive: false,
    score: 0,
    status: 'pending',
    sounds: [
      SOUND_FILES.BT_GHEP_XE_NGANG,
      SOUND_FILES.GHEP_XE_CHUA_DUNG_VI_TRI,
      SOUND_FILES.KHONG_XI_NHAN_TRAI,
    ]
  },
  {
    id: 13,
    shortName: 'NT4',
    name: 'Bài 13: Qua ngã tư có tín hiệu điều khiển giao thông 4',
    isActive: false,
    score: 0,
    status: 'pending',
    sounds: [
      SOUND_FILES.BT_QUA_NGA_TU,
      SOUND_FILES.KHONG_DUNG_TOC_DO,
      SOUND_FILES.TD_KHONG_TANG_SO,
    ]
  },
  {
    id: 14,
    shortName: 'KT',
    name: 'Bài 14: Đi qua vạch kết thúc',
    isActive: false,
    score: 0,
    status: 'pending',
    sounds: [
      SOUND_FILES.BT_KET_THUC,
      SOUND_FILES.TD_BAN_DA_THI_DAT,
      SOUND_FILES.BAN_DA_THI_TRUOT,
    ]
  }
];

// Helper functions for sound management
export const getAllSounds = () => {
  return Object.values(SOUND_FILES);
};

export const getSoundByName = (fileName) => {
  return Object.values(SOUND_FILES).find(sound => sound.file === fileName);
};

// ==================== NOTIFICATION CONFIG ====================
export const NOTIFICATION_KEYS = {
  DAILY_REMINDER_TIME: 'daily_reminder_time',
};

export const NOTIFICATION_DEFAULTS = {
  DAILY_REMINDER_TIME: '20:00', // Default: 8 PM
};
