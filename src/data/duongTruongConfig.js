/**
 * Cấu hình bài thi Đường Trường
 * Bao gồm 4 bài: Xuất phát, Tăng số/Giảm số (khu vực tự do), Kết thúc
 */

// Điểm khởi đầu
export const INITIAL_SCORE = 100;
export const PASS_SCORE = 80;

// Trạng thái bài thi
export const EXAM_PHASE = {
  NOT_STARTED: 'not_started',
  XUAT_PHAT: 'xuat_phat',           // Bài 1: Xuất phát
  KHU_VUC_TU_DO: 'khu_vuc_tu_do',   // Khu vực ngoài bài, lái xe tự do
  TANG_SO: 'tang_so',               // Bài 2: Tăng số, tăng tốc độ
  GIAM_SO: 'giam_so',               // Bài 3: Giảm số, giảm tốc độ
  KET_THUC: 'ket_thuc',             // Bài 4: Kết thúc
  FINISHED: 'finished',             // Đã hoàn thành
};

// Lỗi chung áp dụng cho mọi bài
export const COMMON_ERRORS = [
  {
    id: 'chet_may',
    name: 'Chết máy',
    points: -10,
    disqualify: false,
    sound: 'td_xe_bi_chet_may.wav',
    repeatable: true,
  },
  {
    id: 'rung_giat',
    name: 'Rung giật',
    points: -5,
    disqualify: false,
    sound: 'td_xe_bi_rung_giat_manh.wav',
    repeatable: true,
  },
  {
    id: 'so_khong_phu_hop',
    name: 'Số không phù hợp',
    points: -2,
    disqualify: false,
    sound: 'td_tay_so_khong_phu_hop.wav',
    repeatable: true,
  },
  {
    id: 'vi_pham_quy_tac_gt',
    name: 'Vi phạm quy tắc GT',
    points: -10,
    disqualify: false,
    sound: 'td_vi_pham_quy_tac_giao_thong_duong_bo.wav',
    repeatable: true,
  },
  {
    id: 'qua_vong_tua',
    name: 'Quá vòng tua',
    points: -5,
    disqualify: false,
    sound: 'td_qua_vong_tua_dong_co.wav',
    repeatable: true,
  },
  {
    id: 'lech_lan',
    name: 'Lệch làn',
    points: 0,
    disqualify: true,
    sound: 'td_xe_choang_lai.wav',
  },
];

// Bài 1: Xuất phát
export const EXAM_XUAT_PHAT = {
  id: 'xuat_phat',
  code: 'XP',
  name: 'Bài 1: Xuất phát',
  duration: 30, // 30 giây
  sound: {
    start: 'td_bat_dau_thi.wav',
    timeout: 'td_qua_30_giay.wav',
  },
  errors: [
    {
      id: 'khong_bat_xi_nhan_trai',
      name: 'Không bật xi-nhan trái',
      points: -5,
      sound: 'td_khong_bat_den_xi_nhan_trai.wav',
    },
    {
      id: 'khong_that_day_an_toan',
      name: 'Không thắt dây an toàn',
      points: -5,
      sound: 'td_khong_that_day_an_toan.wav',
    },
    {
      id: 'khong_nha_phanh_tay',
      name: 'Không nhả hết phanh tay',
      points: -5,
      sound: 'td_khong_nha_het_phanh_tay.wav',
    },
    {
      id: 'khong_tang_so_quy_dinh',
      name: 'Không tăng số theo quy định',
      points: -5,
      sound: 'td_khong_tang_dung_so_quy_dinh.wav',
    },
  ],
  // Quá 30 giây = đình chỉ
  timeoutDisqualify: true,
  timeoutReason: 'Quá 30 giây kể từ khi có lệnh xuất phát, chưa khởi hành xe qua vị trí xuất phát',
};

// Bài 2: Tăng số, tăng tốc độ
export const EXAM_TANG_SO = {
  id: 'tang_so',
  code: 'TS',
  name: 'Tăng số, tăng tốc độ',
  sound: {
    start: 'td_bt_tang_so_tang_toc_do.wav',
  },
  errors: [
    {
      id: 'khong_tang_dung_so',
      name: 'Không tăng đúng số',
      points: -5,
      sound: 'td_khong_tang_dung_so_toc_do_theo_quy_dinh.wav',
    },
  ],
  successAction: {
    id: 'hoan_thanh_tang_so',
    name: 'Hoàn thành bài thi',
    // Sau khi ấn sẽ về màn hình chờ bài (khu vực tự do)
  },
};

// Bài 3: Giảm số, giảm tốc độ
export const EXAM_GIAM_SO = {
  id: 'giam_so',
  code: 'GS',
  name: 'Giảm số, giảm tốc độ',
  sound: {
    start: 'td_bt_giamso_giamtocdo.wav',
  },
  errors: [
    {
      id: 'khong_giam_dung_so',
      name: 'Không giảm đúng số',
      points: -5,
      sound: 'td_khong_giam_dung_so_toc_do_theo_quy_dinh.wav',
    },
  ],
  successAction: {
    id: 'hoan_thanh_giam_so',
    name: 'Hoàn thành bài thi',
    // Sau khi ấn sẽ về màn hình chờ bài (khu vực tự do)
  },
};

// Bài 4: Kết thúc
export const EXAM_KET_THUC = {
  id: 'ket_thuc',
  code: 'KT',
  name: 'Bài 4: Kết thúc',
  sound: {
    start: 'td_bt_ket_thuc.wav',
    pass: 'td_ban_da_thi_dat.wav',
    fail: 'td_ban_da_thi_truot.wav',
  },
  errors: [
    {
      id: 'khong_bat_xi_nhan_phai',
      name: 'Không bật xi-nhan phải',
      points: -5,
      sound: 'td_khong_bat_den_xi_nhan_phai.wav',
    },
    {
      id: 'khong_keo_phanh_tay',
      name: 'Không kéo hết phanh tay',
      points: -5,
      sound: 'td_khong_keo_phanh_tay.wav',
    },
    {
      id: 'khong_ve_so_0',
      name: 'Không về được số 0',
      points: -5,
      sound: 'td_khong_ve_duoc_so_0.wav',
    },
  ],
};

// Thông tin khu vực tự do
export const KHU_VUC_TU_DO_INFO = {
  title: 'Khu vực ngoài bài',
  description: 'Lái xe tự do. Theo đúng quy tắc giao thông.',
//   instructions: [
//     'Chọn bài Tăng số hoặc Giảm số để thực hiện',
//     'Mỗi bài cần thực hiện ít nhất 1 lần',
//     'Sau khi hoàn thành cả 2 bài, có thể Kết thúc bài thi',
//   ],
};

// Lỗi truất quyền
export const DISQUALIFY_ERROR = {
  id: 'truat_quyen',
  name: 'Truất quyền thi',
  sound: 'td_ko_thuc_hien_hieu_lenh_sat_hach_vien.wav',
};

/**
 * Kiểm tra có thể kết thúc bài thi không
 * @param {boolean} tangSoCompleted - Đã hoàn thành bài Tăng số
 * @param {boolean} giamSoCompleted - Đã hoàn thành bài Giảm số
 * @returns {boolean}
 */
export const canFinishExam = (tangSoCompleted, giamSoCompleted) => {
  return tangSoCompleted && giamSoCompleted;
};

/**
 * Lấy tên hiển thị của phase
 * @param {string} phase - Phase hiện tại
 * @returns {string}
 */
export const getPhaseDisplayName = (phase) => {
  switch (phase) {
    case EXAM_PHASE.NOT_STARTED:
      return 'Chưa bắt đầu';
    case EXAM_PHASE.XUAT_PHAT:
      return EXAM_XUAT_PHAT.name;
    case EXAM_PHASE.KHU_VUC_TU_DO:
      return 'Khu vực ngoài bài';
    case EXAM_PHASE.TANG_SO:
      return EXAM_TANG_SO.name;
    case EXAM_PHASE.GIAM_SO:
      return EXAM_GIAM_SO.name;
    case EXAM_PHASE.KET_THUC:
      return EXAM_KET_THUC.name;
    case EXAM_PHASE.FINISHED:
      return 'Hoàn thành';
    default:
      return '';
  }
};

/**
 * Lấy mã code của phase
 * @param {string} phase - Phase hiện tại
 * @returns {string}
 */
export const getPhaseCode = (phase) => {
  switch (phase) {
    case EXAM_PHASE.XUAT_PHAT:
      return EXAM_XUAT_PHAT.code;
    case EXAM_PHASE.TANG_SO:
      return EXAM_TANG_SO.code;
    case EXAM_PHASE.GIAM_SO:
      return EXAM_GIAM_SO.code;
    case EXAM_PHASE.KET_THUC:
      return EXAM_KET_THUC.code;
    default:
      return '';
  }
};
