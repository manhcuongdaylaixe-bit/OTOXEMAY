import IMAGE_DEFAULT from '@assets/questions/36.webp';
import QUESTION_MAP from '@data/questionMap';
import QUESTION_NOIBO_MOTO_MAP from '@data/questionNoiBoMotoMap';
import QUESTION_NOIBO_OTO_MAP from '@data/questionNoiBoOtoMap';

// Danh sách hạng mô tô
const MOTO_LICENSES = ['a1', 'a', 'b1'];

/**
 * Kiểm tra xem typeLicense có phải là mô tô không
 * @param {Array|string} typeLicense - Danh sách hoặc chuỗi hạng bằng lái
 * @returns {boolean}
 */
const isMotoLicense = typeLicense => {
  if (!typeLicense) return false;
  const licenses = Array.isArray(typeLicense) ? typeLicense : [typeLicense];
  return MOTO_LICENSES.some(moto =>
    licenses.some(license => license?.toLowerCase() === moto),
  );
};

/**
 * Lấy ảnh cho câu hỏi dựa trên hệ và loại bằng lái
 * @param {string} imageName - Tên file ảnh
 * @param {number} heValue - Hệ (1: Dân sự, 2: Công an)
 * @param {Array|string} typeLicense - Loại bằng lái (để xác định mô tô hay ô tô cho hệ công an)
 * @returns {ImageSource}
 */
export const getImageMap = (imageName, heValue, typeLicense) => {
  if (!imageName || !heValue) return IMAGE_DEFAULT;

  // Hệ dân sự
  if (heValue === 1) {
    return QUESTION_MAP[imageName] || IMAGE_DEFAULT;
  }

  // Hệ công an - phân biệt mô tô và ô tô
  const isMoto = isMotoLicense(typeLicense);
  const imageMap = isMoto ? QUESTION_NOIBO_MOTO_MAP : QUESTION_NOIBO_OTO_MAP;

  return imageMap[imageName] || IMAGE_DEFAULT;
};
