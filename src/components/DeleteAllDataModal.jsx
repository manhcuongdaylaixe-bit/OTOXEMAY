import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Modal from 'react-native-modal';

const DeleteAllDataModal = ({visible, onSubmit, onCancel}) => {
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
          <Text style={styles.title}>Xóa dữ liệu</Text>

          <Text style={styles.message}>
            Bạn có muốn xóa toàn bộ dữ liệu học và thi không?
          </Text>

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelText}>Không</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmButton} onPress={onSubmit}>
              <Text style={styles.confirmText}>Xóa</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default DeleteAllDataModal;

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
    textTransform: 'uppercase',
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
    justifyContent: 'space-between',
  },
  cancelButton: {
    padding: 10,
    backgroundColor: '#eee',
    borderRadius: 6,
    flex: 1,
    marginRight: 5,
  },
  confirmButton: {
    padding: 10,
    backgroundColor: '#f44',
    borderRadius: 6,
    flex: 1,
    marginLeft: 5,
  },
  cancelText: {
    textAlign: 'center',
    color: '#333',
  },
  confirmText: {
    textAlign: 'center',
    color: '#fff',
  },
});
