import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {COLORS} from '@utils/constants';
import ContactButtons from './ContactButtons';

const SubscriptionExpiredModal = ({visible, onClose, isExpired = true}) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}>
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}>
        <View
          style={styles.modalContainer}
          onStartShouldSetResponder={() => true}
          onTouchEnd={e => e.stopPropagation()}>
          {/* Icon */}
          <View style={styles.iconContainer}>
            <Icon name="lock-closed" size={60} color={COLORS.mainTabExamRed} />
          </View>

          {/* Title */}
          <Text style={styles.title}>
            {isExpired ? 'Tài khoản đã bị khoá' : 'Tài khoản sắp bị khoá'}
          </Text>

          {/* Message */}
          <Text style={styles.message}>
            {isExpired
              ? 'Tài khoản của bạn đã bị khoá do gói bạn đăng ký đã hết hạn. Vui lòng liên hệ Admin để tiếp tục sử dụng các tính năng nhé!'
              : 'Tài khoản của bạn sắp hết hạn. Vui lòng liên hệ Admin để gia hạn và tiếp tục sử dụng các tính năng nhé!'}
          </Text>

          {/* Buttons */}
          <ContactButtons
            callLabel="Gọi điện"
            zaloLabel="Liên hệ Zalo"
            style={styles.buttonsContainer}
          />
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '85%',
    maxWidth: 400,
    alignItems: 'center',
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFE5E5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  callButton: {
    backgroundColor: COLORS.mainTabExamRed,
  },
  zaloButton: {
    backgroundColor: '#0068FF',
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  zaloIconWrapper: {
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  zaloIcon: {
    width: 20,
    height: 20,
  },
});

export default SubscriptionExpiredModal;
