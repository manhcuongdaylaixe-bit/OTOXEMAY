/**
 * Cấu hình bài thi Sa Hình theo hạng bằng lái
 */

// Danh sách lỗi chung áp dụng cho mọi bài
export const COMMON_ERRORS = [
  {
    id: 'chet_may',
    name: 'Chết máy',
    points: -5,
    disqualify: false,
    sound: 'chet_may.wav',
  },
  {
    id: 'dong_co_4000',
    name: 'Quá vòng tua',
    points: -5,
    disqualify: false,
    sound: 'vong_tua_dong_co_qua_muc.wav',
  },
  {
    id: 'qua_toc_do',
    name: 'Quá tốc độ',
    points: -1,
    disqualify: false,
    sound: 'di_qua_toc_do.wav',
  },
];

// Cấu hình thời gian theo hạng (giây)
export const LICENSE_CONFIG = {
  b: { totalTime: 18 * 60, hasGhepDoc: true, hasGhepNgang: true },
  c1: { totalTime: 20 * 60, hasGhepDoc: true, hasGhepNgang: false },
  c: { totalTime: 20 * 60, hasGhepDoc: false, hasGhepNgang: true },
  d1: { totalTime: 15 * 60, hasGhepDoc: false, hasGhepNgang: true },
};

// Điểm truất quyền và điểm đạt theo chế độ
export const MODE_CONFIG = {
  practice: { disqualifyScore: 0, passScore: 80, name: 'Tập' },
  exam: { disqualifyScore: 80, passScore: 80, name: 'Thi' },
};

// Timer type
export const TIMER_TYPE = {
  COUNTDOWN_30S: 'countdown_30s',
  COUNTDOWN_30S_FAIL: 'countdown_30s_fail',
  COUNTDOWN_2MIN: 'countdown_2min',
  NO_TIMER: 'no_timer',
};

// Danh sách 14 bài thi hạng B (đầy đủ)
export const SA_HINH_EXAMS_B = [
  {
    id: 1,
    shortName: '1',
    abbr: 'ST',
    name: 'Bài 1: Xuất phát',
    timerType: TIMER_TYPE.COUNTDOWN_30S,
    duration: 30,
    warningAt: 10,
    sound: {
      start: 'bai_thi_sat_hach_lai_xe_bat_dau.wav',
      warning: 'da_qua_20_giay.wav',
      fail: 'da_qua_30_giay.wav',
    },
    errors: [
      { id: 'khong_bat_xi_nhan_trai', name: 'Không bật xi-nhan trái', points: -5, sound: 'khong_bat_xi_nhan_trai.wav' },
      { id: 'khong_tat_xi_nhan', name: 'Không tắt xi-nhan', points: -5, sound: 'khong_tat_xi_nhan.wav' },
      { id: 'khong_that_day_an_toan', name: 'Không thắt dây an toàn', points: -5, sound: 'khong_that_day_an_toan.wav' },
    ],
    completionActions: [],
  },
  {
    id: 2,
    shortName: '2',
    abbr: 'CW',
    name: 'Bài 2: Dừng xe nhường đường cho người đi bộ',
    timerType: TIMER_TYPE.NO_TIMER,
    sound: {
      start: 'bt_dung_xe_nhuong_duong_cho_nguoi_di_bo.wav',
    },
    errors: [
      { id: 'dung_xe_chua_den_vi_tri', name: 'Dừng xe chưa đến vị trí', points: -5, sound: 'dung_xe_chua_dung_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'dung_xe_qua_vi_tri', name: 'Dừng xe quá vị trí', points: -5, sound: 'dung_xe_qua_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'khong_dung_xe', name: 'Không dừng xe', points: -5, sound: 'khong_dung_xe.wav', exclusiveGroup: 'position' },
    ],
    successAction: { id: 'dung_xe_dung_vi_tri', name: 'Dừng xe đúng vị trí', sound: 'nhan_bai.wav' },
    completionActions: [],
  },
  {
    id: 3,
    shortName: '3',
    abbr: 'SL',
    name: 'Bài 3: Dừng và khởi hành xe ngang dốc',
    timerType: TIMER_TYPE.COUNTDOWN_30S_FAIL,
    duration: 30,
    sound: {
      start: 'bt_dung_khoi_hanh_xe_ngang_doc.wav',
      fail: 'da_qua_30_giay.wav',
    },
    errors: [
      { id: 'dung_xe_chua_den_vi_tri', name: 'Dừng xe chưa đến vị trí', points: -5, sound: 'dung_xe_chua_dung_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'dung_xe_qua_vi_tri', name: 'Dừng xe quá vị trí', points: 0, disqualify: true, sound: 'dung_xe_qua_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'khong_dung_xe', name: 'Không dừng xe', points: 0, disqualify: true, sound: 'khong_dung_xe.wav', exclusiveGroup: 'position' },
      { id: 'xe_tut_doc', name: 'Xe tụt dốc', points: 0, disqualify: true, sound: 'xe_tut_doc_qua_khoang_cach_quy_dinh.wav', ignoreSuccessAction: true },
    ],
    successAction: { id: 'dung_xe_dung_vi_tri', name: 'Dừng xe đúng vị trí', sound: 'nhan_bai.wav' },
    completionActions: [],
  },
  {
    id: 4,
    shortName: '4',
    abbr: 'Z',
    name: 'Bài 4: Qua vệt bánh xe đường vòng vuông góc',
    timerType: TIMER_TYPE.COUNTDOWN_2MIN,
    duration: 120,
    sound: {
      start: 'bt_qua_vet_banh_xe_duong_vong_vuong_goc.wav',
      overtime: 'qua_thoi_gian_mot_bai.wav',
    },
    errors: [
      { id: 'khong_di_qua_vet_banh_xe', name: 'Không đi qua vệt bánh xe', points: 0, disqualify: true, sound: 'khong_di_qua_vet_banh_xe.wav' },
      { id: 'banh_xe_de_len_vach', name: 'Bánh xe đè vạch', points: -5, sound: 'banh_xe_de_vach.wav', repeatable: true },
    ],
    completionActions: [],
  },
  {
    id: 5,
    shortName: '5',
    abbr: 'CR1',
    name: 'Bài 5: Qua ngã tư có tín hiệu điều khiển giao thông (Lần 1)',
    timerType: TIMER_TYPE.COUNTDOWN_30S,
    duration: 30,
    warningAt: 10,
    sound: {
      start: 'bt_qua_nga_tu_co_tin_hieu_dieu_khien_giao_thong.wav',
      warning: 'da_qua_20_giay.wav',
      fail: 'da_qua_30_giay.wav',
    },
    errors: [
      { id: 'dung_xe_chua_den_vi_tri', name: 'Dừng xe chưa đến vị trí', points: -5, sound: 'dung_xe_chua_dung_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'dung_xe_qua_vi_tri', name: 'Dừng xe quá vị trí', points: -5, sound: 'dung_xe_qua_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'vuot_den_do', name: 'Vượt đèn đỏ', points: -10, sound: 'vuot_den_do.wav' },
    ],
    successAction: { id: 'dung_xe_dung_vi_tri', name: 'Dừng xe đúng vị trí', sound: 'nhan_bai.wav' },
    completionActions: [],
  },
  {
    id: 6,
    shortName: '6',
    abbr: 'S',
    name: 'Bài 6: Đường vòng quanh co',
    timerType: TIMER_TYPE.COUNTDOWN_2MIN,
    duration: 120,
    sound: {
      start: 'bt_duong_vong_quanh_co.wav',
      overtime: 'qua_thoi_gian_mot_bai.wav',
    },
    errors: [
      { id: 'banh_xe_de_len_vach', name: 'Bánh xe đè lên vạch', points: -5, sound: 'banh_xe_de_vach.wav', repeatable: true },
    ],
    completionActions: [],
  },
  {
    id: 7,
    shortName: '7',
    abbr: 'CR2',
    name: 'Bài 7: Qua ngã tư có tín hiệu điều khiển giao thông (Lần 2)',
    timerType: TIMER_TYPE.COUNTDOWN_30S,
    duration: 30,
    warningAt: 10,
    sound: {
      start: 'bt_qua_nga_tu_co_tin_hieu_dieu_khien_giao_thong.wav',
      warning: 'da_qua_20_giay.wav',
      fail: 'da_qua_30_giay.wav',
    },
    errors: [
      { id: 'dung_xe_chua_den_vi_tri', name: 'Dừng xe chưa đến vị trí', points: -5, sound: 'dung_xe_chua_dung_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'dung_xe_qua_vi_tri', name: 'Dừng xe quá vị trí', points: -5, sound: 'dung_xe_qua_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'vuot_den_do', name: 'Vượt đèn đỏ', points: -10, sound: 'vuot_den_do.wav' },
    ],
    successAction: { id: 'dung_xe_dung_vi_tri', name: 'Dừng xe đúng vị trí', sound: 'nhan_bai.wav' },
    completionActions: [],
  },
  {
    id: 8,
    shortName: '8',
    abbr: 'T',
    name: 'Bài 8: Ghép xe dọc vào nơi đỗ',
    timerType: TIMER_TYPE.COUNTDOWN_2MIN,
    duration: 120,
    sound: {
      start: 'bt_ghep_xe_doc_vao_noi_do.wav',
      overtime: 'qua_thoi_gian_mot_bai.wav',
    },
    errors: [
      { id: 'ghep_xe_sai_vi_tri', name: 'Ghép xe sai vị trí', points: -5, sound: 'ghep_xe_chua_dung_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'khong_ghep_xe', name: 'Không ghép xe', points: 0, disqualify: true, sound: 'khong_ghep_xe.wav', exclusiveGroup: 'position' },
      { id: 'banh_xe_de_len_vach', name: 'Bánh xe đè vạch', points: -5, sound: 'banh_xe_de_vach.wav', repeatable: true, ignoreSuccessAction: true },
    ],
    successAction: { id: 'ghep_xe_dung_vi_tri', name: 'Ghép xe đúng vị trí', sound: 'nhan_bai.wav' },
    completionActions: [],
    licenseRequired: ['b', 'c1'],
  },
  {
    id: 9,
    shortName: '9',
    abbr: 'CR3',
    name: 'Bài 9: Qua ngã tư có tín hiệu điều khiển giao thông (Lần 3)',
    timerType: TIMER_TYPE.COUNTDOWN_30S,
    duration: 30,
    warningAt: 10,
    sound: {
      start: 'bt_qua_nga_tu_co_tin_hieu_dieu_khien_giao_thong.wav',
      warning: 'da_qua_20_giay.wav',
      fail: 'da_qua_30_giay.wav',
    },
    errors: [
      { id: 'dung_xe_chua_den_vi_tri', name: 'Dừng xe chưa đến vị trí', points: -5, sound: 'dung_xe_chua_dung_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'dung_xe_qua_vi_tri', name: 'Dừng xe quá vị trí', points: -5, sound: 'dung_xe_qua_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'vuot_den_do', name: 'Vượt đèn đỏ', points: -10, sound: 'vuot_den_do.wav' },
      { id: 'khong_bat_xi_nhan_trai', name: 'Không bật xi-nhan trái', points: -5, sound: 'khong_bat_xi_nhan_trai.wav' },
    ],
    successAction: { id: 'dung_xe_dung_vi_tri', name: 'Dừng xe đúng vị trí', sound: 'nhan_bai.wav' },
    completionActions: [],
  },
  {
    id: 10,
    shortName: '10',
    abbr: 'RA',
    name: 'Bài 10: Tạm dừng ở chỗ có đường sắt chạy qua',
    timerType: TIMER_TYPE.COUNTDOWN_2MIN,
    duration: 120,
    sound: {
      start: 'bt_tam_dung_o_cho_co_duong_sat_chay_qua.wav',
      overtime: 'qua_thoi_gian_mot_bai.wav',
    },
    errors: [
      { id: 'dung_xe_chua_den_vi_tri', name: 'Dừng xe chưa đến vị trí', points: -5, sound: 'dung_xe_chua_dung_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'dung_xe_qua_vi_tri', name: 'Dừng xe quá vị trí', points: -5, sound: 'dung_xe_qua_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'khong_dung_xe', name: 'Không dừng xe', points: -5, sound: 'khong_dung_xe.wav', exclusiveGroup: 'position' },
    ],
    successAction: { id: 'dung_xe_dung_vi_tri', name: 'Dừng xe đúng vị trí', sound: 'nhan_bai.wav' },
    completionActions: [],
  },
  {
    id: 11,
    shortName: '11',
    abbr: 'GE',
    name: 'Bài 11: Thay đổi số trên đường thẳng',
    timerType: TIMER_TYPE.COUNTDOWN_2MIN,
    duration: 120,
    sound: {
      start: 'bt_thay_doi_so_tren_duong_bang.wav',
      overtime: 'qua_thoi_gian_mot_bai.wav',
    },
    errors: [
      { id: 'tang_so_sai', name: 'Tăng số sai', points: -5, sound: 'tang_so_sai.wav' },
      { id: 'giam_so_sai', name: 'Giảm số sai', points: -5, sound: 'giam_so_sai.wav' },
      { id: 'khong_dat_toc_do', name: 'Không đạt tốc độ quy định', points: -5, sound: 'khong_dat_toc_do.wav' },
    ],
    completionActions: [],
  },
  {
    id: 12,
    shortName: '12',
    abbr: 'P',
    name: 'Bài 12: Ghép xe ngang vào nơi đỗ',
    timerType: TIMER_TYPE.COUNTDOWN_2MIN,
    duration: 120,
    sound: {
      start: 'bt_ghep_xe_ngang_vao_noi_do.wav',
      overtime: 'qua_thoi_gian_mot_bai.wav',
    },
    errors: [
      { id: 'ghep_xe_sai_vi_tri', name: 'Ghép xe sai vị trí', points: -5, sound: 'ghep_xe_chua_dung_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'banh_xe_de_len_vach', name: 'Bánh xe đè vạch', points: -5, sound: 'banh_xe_de_vach.wav', repeatable: true, ignoreSuccessAction: true },
      { id: 'khong_ghep_xe', name: 'Không ghép xe', points: 0, disqualify: true, sound: 'ban_bi_truat_quyen_thi.wav', exclusiveGroup: 'position' },
    ],
    successAction: { id: 'ghep_xe_dung_vi_tri', name: 'Ghép xe đúng vị trí', sound: 'nhan_bai.wav' },
    completionActions: [],
    licenseRequired: ['b', 'c', 'd1'],
  },
  {
    id: 13,
    shortName: '13',
    abbr: 'CR4',
    name: 'Bài 13: Qua ngã tư có tín hiệu điều khiển giao thông (Lần 4)',
    timerType: TIMER_TYPE.COUNTDOWN_30S,
    duration: 30,
    warningAt: 10,
    sound: {
      start: 'bt_qua_nga_tu_co_tin_hieu_dieu_khien_giao_thong.wav',
      warning: 'da_qua_20_giay.wav',
      fail: 'da_qua_30_giay.wav',
    },
    errors: [
      { id: 'dung_xe_chua_den_vi_tri', name: 'Dừng xe chưa đến vị trí', points: -5, sound: 'dung_xe_chua_dung_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'dung_xe_qua_vi_tri', name: 'Dừng xe quá vị trí', points: -5, sound: 'dung_xe_qua_vi_tri.wav', exclusiveGroup: 'position' },
      { id: 'vuot_den_do', name: 'Vượt đèn đỏ', points: -10, sound: 'vuot_den_do.wav' },
      { id: 'khong_bat_xi_nhan_phai', name: 'Không bật xi-nhan phải', points: -5, sound: 'khong_bat_xi_nhan_phai.wav' },
    ],
    successAction: { id: 'dung_xe_dung_vi_tri', name: 'Dừng xe đúng vị trí', sound: 'nhan_bai.wav' },
    completionActions: [],
  },
  {
    id: 14,
    shortName: '14',
    abbr: 'FI',
    name: 'Bài 14: Kết thúc',
    timerType: TIMER_TYPE.NO_TIMER,
    sound: {
      start: 'bt_ket_thuc.wav',
      pass: 'ban_da_thi_dat_phan_thi_sat_hach_lai_xe_trong_hinh.wav',
      fail: 'ban_da_thi_truot_ban_can_luyen_tap_them.wav',
    },
    errors: [
      { id: 'khong_xi_nhan_phai', name: 'Không xi-nhan phải', points: -5, sound: 'khong_bat_xi_nhan_phai.wav' },
      { id: 'khong_qua_vach_ket_thuc', name: 'Không qua vạch kết thúc', points: 0, disqualify: true, sound: 'ban_bi_truat_quyen_thi.wav' },
    ],
    completionActions: [],
    isFinal: true,
  },
];

// Tình huống nguy hiểm (có thể xuất hiện bất kỳ lúc nào)
export const DANGER_SITUATION = {
  id: 'danger',
  name: 'Tình huống nguy hiểm',
  sound: 'khan_cap.wav',
  delaySeconds: 5, // Delay 5s sau bài được cấu hình trước khi phát sound
  errors: [
    { id: 'khong_tuan_thu_tin_hieu_khan_cap', name: 'Không tuân thủ tín hiệu khẩn cấp', points: -10, sound: 'khong_tuan_thu_dung_tin_hieu_khan_cap.wav' },
  ],
};

// Điểm đỗ/trượt
export const PASS_SCORE = 80;
export const INITIAL_SCORE = 100;

/**
 * Lấy mức điểm truất quyền theo chế độ
 * @param {string} mode - Chế độ thi (practice, exam)
 * @returns {number} - Mức điểm truất quyền
 */
export const getDisqualifyScoreByMode = (mode) => {
  const config = MODE_CONFIG[mode];
  return config ? config.disqualifyScore : 80;
};

/**
 * Lấy điểm đạt theo chế độ
 * @param {string} mode - Chế độ thi (practice, exam)
 * @returns {number} - Điểm đạt
 */
export const getPassScoreByMode = (mode) => {
  const config = MODE_CONFIG[mode];
  return config ? config.passScore : 80;
};

/**
 * Lấy danh sách bài thi theo hạng
 * @param {string} license - Hạng bằng lái (b, c1, c, d)
 * @returns {Array} - Danh sách bài thi phù hợp
 */
export const getExamsByLicense = (license) => {
  const config = LICENSE_CONFIG[license.toLowerCase()];
  if (!config) return SA_HINH_EXAMS_B;

  return SA_HINH_EXAMS_B.filter(exam => {
    // Nếu không có licenseRequired, bài này áp dụng cho tất cả
    if (!exam.licenseRequired) return true;
    // Kiểm tra hạng có trong danh sách không
    return exam.licenseRequired.includes(license.toLowerCase());
  });
};

/**
 * Lấy tổng thời gian theo hạng
 * @param {string} license - Hạng bằng lái
 * @returns {number} - Tổng thời gian (giây)
 */
export const getTotalTimeByLicense = (license) => {
  const config = LICENSE_CONFIG[license.toLowerCase()];
  return config ? config.totalTime : 18 * 60; // Default 18 phút
};
