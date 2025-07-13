import React from 'react';
import {
  Modal,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
  View,
} from 'react-native';

// Import ảnh từ assets/summary
import AgeAndGPLX from '@assets/summary/AgeAndGPLX.png';
import MaxSpeed from '@assets/summary/MaxSpeed.png';
import KhoangCachAnToan from '@assets/summary/KhoangCachAnToan.png';
import BienBaoCam from '@assets/summary/BienBaoCam.png';
import SaHinh from '@assets/summary/SaHinh.png';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

// Map hint keys với ảnh tương ứng
const HINT_IMAGE_MAP = {
  dotuoi_hanggplx: AgeAndGPLX,
  quydinh_tocdotoida: MaxSpeed,
  khoach_cach_an_toan: KhoangCachAnToan,
  nguyentac_giaibienbaocam: BienBaoCam,
  giaisahinh: SaHinh,
};

export const HintModal = ({visible, hintKey, onClose}) => {
  const hintImage = HINT_IMAGE_MAP[hintKey];

  if (!visible || !hintImage) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}>
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}>
        <TouchableOpacity
          style={styles.modalContainer}
          activeOpacity={1}
          onPress={e => e.stopPropagation()}>
          {/* Nội dung ảnh trong ScrollView */}
          <ScrollView
            style={styles.scrollContainer}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={true}
            bounces={false}>
            <Image
              source={hintImage}
              style={styles.hintImage}
              resizeMode="contain"
              onError={error => console.log('Image load error:', error)}
              onLoad={() => console.log('Image loaded successfully')}
            />
          </ScrollView>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: screenWidth * 0.9,
    height: screenHeight * 0.8, // Responsive height
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',
    maxHeight: screenHeight * 0.6,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hintImage: {
    width: '100%',
    height: '100%', // Chiếm hết chiều cao của container
    resizeMode: 'contain',
  },
});
