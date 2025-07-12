import {COLORS} from '@utils/constants';
import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Modal} from 'react-native';

const ConfirmExamRightModal = ({
  visible,
  onSubmit,
  onResume,
  unansweredCount,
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
            <Text style={styles.title}>Hoàn thành bài thi</Text>
            {unansweredCount > 0 && (
              <Text style={styles.messageUN}>
                Bạn còn {unansweredCount} câu chưa làm
              </Text>
            )}
            <Text style={styles.message}>
              {unansweredCount > 0
                ? 'Bạn có muốn nộp bài thi không?'
                : 'Nộp bài thi ngay và chấm điểm'}
            </Text>

            <View style={styles.buttons}>
              <TouchableOpacity style={styles.cancelButton} onPress={onResume}>
                <Text style={styles.cancelText}>Không</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmButton} onPress={onSubmit}>
                <Text style={styles.confirmText}>Nộp bài</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ConfirmExamRightModal;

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
    marginBottom: 15,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  messageUN: {
    fontSize: 16,
    marginBottom: 10,
    textAlign: 'center',
  },
  buttons: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelButton: {
    paddingHorizontal: 10,
    paddingVertical: 15,
    backgroundColor: '#eee',
    borderRadius: 6,
    flex: 0.5,
  },
  confirmButton: {
    paddingHorizontal: 10,
    paddingVertical: 15,
    backgroundColor: COLORS.mainTabExamRed,
    borderRadius: 6,
    flex: 0.5,
  },
  cancelText: {
    textAlign: 'center',
    color: '#333',
    fontSize: 16,
    fontWeight: 600,
  },
  confirmText: {
    textAlign: 'center',
    color: '#fff',
    fontSize: 16,
    fontWeight: 600,
  },
});
