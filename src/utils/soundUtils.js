import Sound from 'react-native-sound';

Sound.setCategory('Playback');

let currentSound = null;
let soundQueue = [];
let isProcessingQueue = false;

/**
 * Xử lý queue âm thanh
 */
const processQueue = () => {
  if (isProcessingQueue || soundQueue.length === 0) return;
  
  isProcessingQueue = true;
  const { fileName, onComplete, onError } = soundQueue.shift();
  
  playSoundInternal(fileName, () => {
    onComplete?.();
    isProcessingQueue = false;
    processQueue();
  }, (err) => {
    onError?.(err);
    isProcessingQueue = false;
    processQueue();
  });
};

/**
 * Phát âm thanh nội bộ (không qua queue)
 */
const playSoundInternal = (fileName, onComplete, onError) => {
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
 * Phát âm thanh từ file (thêm vào queue)
 * @param {string} fileName - Tên file âm thanh (có hoặc không có extension)
 * @param {Function} onComplete - Callback khi phát xong
 * @param {Function} onError - Callback khi có lỗi
 */
export const playSound = (fileName, onComplete, onError) => {
  soundQueue.push({ fileName, onComplete, onError });
  processQueue();
};

/**
 * Phát âm thanh ngay lập tức (dừng sound hiện tại và clear queue)
 */
export const playSoundImmediate = (fileName, onComplete, onError) => {
  clearQueue();
  stopSound();
  playSoundInternal(fileName, onComplete, onError);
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
  isProcessingQueue = false;
};

/**
 * Xóa queue
 */
export const clearQueue = () => {
  soundQueue = [];
  isProcessingQueue = false;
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
  return currentSound !== null || isProcessingQueue;
};

export default {
  playSound,
  playSoundImmediate,
  stopSound,
  clearQueue,
  isPlayingSound,
};
