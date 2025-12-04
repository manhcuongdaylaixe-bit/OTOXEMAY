import Sound from 'react-native-sound';

Sound.setCategory('Playback');

let currentSound = null;

/**
 * Phát âm thanh từ file (cancel sound hiện tại nếu đang phát)
 * @param {string} fileName - Tên file âm thanh (có hoặc không có extension)
 * @param {Function} onComplete - Callback khi phát xong
 * @param {Function} onError - Callback khi có lỗi
 */
export const playSound = (fileName, onComplete, onError) => {
  // Dừng sound hiện tại nếu đang phát
  if (currentSound) {
    currentSound.stop();
    currentSound.release();
    currentSound = null;
  }

  if (!fileName) {
    onError?.('Không có file âm thanh');
    return;
  }

  const tryLoadSound = (name, isRetry = false) => {
    const sound = new Sound(name, Sound.MAIN_BUNDLE, (error) => {
      if (error) {
        if (!isRetry) {
          const fileNameWithoutExt = fileName.replace(/\.(mp3|wav)$/, '');
          tryLoadSound(fileNameWithoutExt, true);
        } else {
          console.log('Sound load error:', error, 'File:', fileName);
          onError?.(error);
        }
        return;
      }
      
      currentSound = sound;
      currentSound.play((success) => {
        if (success) {
          onComplete?.();
        } else {
          onError?.('Phát âm thanh thất bại');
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
