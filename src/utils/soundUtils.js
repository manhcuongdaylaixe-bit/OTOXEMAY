import Sound from 'react-native-sound';
import { Platform } from 'react-native';

Sound.setCategory('Playback');

let currentSound = null;

/**
 * Normalize tên file cho Android (lowercase, underscore -> hyphen, bỏ extension)
 * iOS giữ nguyên
 */
const normalizeFileName = (fileName) => {
  if (Platform.OS === 'android') {
    // Android: lowercase, underscore -> hyphen, bỏ extension
    return fileName
      .toLowerCase()
      .replace(/\.(mp3|wav)$/, '')
      .replace(/_/g, '-');
  }
  // iOS: giữ nguyên
  return fileName;
};

/**
 * Phát âm thanh từ file (cancel sound hiện tại nếu đang phát)
 * @param {string} fileName - Tên file âm thanh (có hoặc không có extension)
 * @param {Function} onComplete - Callback khi phát xong
 * @param {string} folder - Tên folder chứa file (optional, mặc định là root)
 */
export const playSound = (fileName, onComplete, folder = null) => {
  // Dừng sound hiện tại nếu đang phát
  if (currentSound) {
    currentSound.stop();
    currentSound.release();
    currentSound = null;
  }

  if (!fileName) {
    return;
  }

  // Build full path với folder nếu có
  const buildPath = (name) => {
    if (folder) {
      return `${folder}/${name}`;
    }
    return name;
  };

  const tryLoadSound = (name, isRetry = false) => {
    const normalizedName = normalizeFileName(name);
    const fullPath = buildPath(normalizedName);
    const sound = new Sound(fullPath, Sound.MAIN_BUNDLE, (error) => {
      if (error) {
        if (!isRetry) {
          const fileNameWithoutExt = fileName.replace(/\.(mp3|wav)$/, '');
          tryLoadSound(fileNameWithoutExt, true);
        } else {
          console.log('Sound load error:', error, 'File:', fullPath);
        }
        return;
      }
      
      currentSound = sound;
      currentSound.play((success) => {
        if (success) {
          onComplete?.();
        }
        releaseSound();
      });
    });
  };

  tryLoadSound(fileName);
};

/**
 * Dừng âm thanh đang phát
 */
export const stopSound = () => {
  if (currentSound) {
    currentSound.stop();
    currentSound.release();
    currentSound = null;
  }
};

/**
 * Giải phóng âm thanh
 */
const releaseSound = () => {
  if (currentSound) {
    currentSound.release();
    currentSound = null;
  }
};

/**
 * Kiểm tra đang phát âm thanh
 */
export const isPlayingSound = () => {
  return currentSound !== null;
};

// Giữ lại các hàm cũ để tương thích ngược (deprecated)
export const clearQueue = () => {};
export const playSoundImmediate = playSound;

export default {
  playSound,
  playSoundImmediate,
  stopSound,
  clearQueue,
  isPlayingSound,
};
