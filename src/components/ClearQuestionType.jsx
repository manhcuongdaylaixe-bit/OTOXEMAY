import {COLORS} from '@utils/constants';
import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Modal from 'react-native-modal';

const ClearQuestionType = ({visible, onSubmit, onResume}) => {
  return (
    <Modal
      animationIn="zoomIn"
      animationOut="zoomOut"
      customBackdrop={
        <View style={{flex: 1, backgroundColor: 'rgba(0,0,0,0.4)'}} />
      }
      backdropTransitionOutTiming={0}
      isVisible={visible}>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>
            Bạn có muốn học lại toàn bộ chương này?
          </Text>
          <Text style={styles.message}>Mọi tiến trình đã học sẽ được xoá.</Text>

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.cancelButton} onPress={onResume}>
              <Text style={styles.cancelText}>Huỷ</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmButton} onPress={onSubmit}>
              <Text style={styles.confirmText}>Học lại</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ClearQuestionType;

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
