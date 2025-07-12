import {COLORS_EXAM} from '@utils/constants';
import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Modal} from 'react-native';

const ConfirmExamLeftModal = ({
  visible,
  onCancel,
  onPending,
  onResume,
  isRamdomExam,
}) => {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onResume}>
      <View style={styles.modalOverlay}>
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
      </View>
    </Modal>
  );
};

export default ConfirmExamLeftModal;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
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
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    marginBottom: 10,
    textAlign: 'center',
  },
  buttons: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: 10,
  },
  cancelButton: {
    paddingHorizontal: 10,
    paddingVertical: 15,
    backgroundColor: 'blue',
    borderRadius: 6,
  },
  pendingButton: {
    paddingHorizontal: 10,
    paddingVertical: 15,
    backgroundColor: COLORS_EXAM.PENDING,
    borderRadius: 6,
  },
  confirmButton: {
    paddingHorizontal: 10,
    paddingVertical: 15,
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
