import React from 'react';
import {
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Modal, 
  Dimensions
} from 'react-native';
import {COLORS} from '@utils/constants';

const {width} = Dimensions.get('window');

const DeleteAllDataModal = ({visible, onSubmit, onCancel}) => {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onCancel}>
      <View style={styles.modalOverlay}>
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
      </View>
    </Modal>
  );
};

export default DeleteAllDataModal;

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
