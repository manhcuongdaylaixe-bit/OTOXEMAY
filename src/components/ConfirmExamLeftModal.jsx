import {COLORS_EXAM} from '@utils/constants';
import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Modal from 'react-native-modal';

const ConfirmExamLeftModal = ({
  visible,
  onCancel,
  onPending,
  onResume,
  isRamdomExam,
}) => {
  return (
    <Modal
      animationIn="zoomInLeft"
      animationOut="zoomOutLeft"
      customBackdrop={
        <View style={{flex: 1, backgroundColor: 'rgba(0,0,0,0.4)'}} />
      }
      backdropTransitionOutTiming={0}
      isVisible={visible}>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>Bạn đang rời bài thi</Text>
          <Text style={styles.message}>Xác nhận rời khỏi bài thi?</Text>

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.cancelButton} onPress={onResume}>
              <Text style={styles.cancelText}>Tiếp tục làm bài thi</Text>
            </TouchableOpacity>
            {!isRamdomExam && (
              <>
                <TouchableOpacity
                  style={styles.pendingButton}
                  onPress={onPending}>
                  <Text style={styles.pendingText}>Tạm dừng bài thi</Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity style={styles.confirmButton} onPress={onCancel}>
              <Text style={styles.confirmText}>Bỏ bài thi</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ConfirmExamLeftModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  buttons: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: 10,
  },
  cancelButton: {
    padding: 10,
    backgroundColor: 'blue',
    borderRadius: 6,
  },
  pendingButton: {
    padding: 10,
    backgroundColor: COLORS_EXAM.PENDING,
    borderRadius: 6,
  },
  confirmButton: {
    padding: 10,
    backgroundColor: '#f44',
    borderRadius: 6,
  },
  cancelText: {
    textAlign: 'center',
    color: '#fff',
    fontWeight: 500,
  },
  pendingText: {
    textAlign: 'center',
    color: '#fff',
    fontWeight: 500,
  },
  confirmText: {
    textAlign: 'center',
    color: '#fff',
    fontWeight: 500,
  },
});
