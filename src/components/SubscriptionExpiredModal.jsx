import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {COLORS} from '@utils/constants';

const SubscriptionExpiredModal = ({visible, onClose}) => {
  const ADMIN_PHONE = '0388096589'; // Số điện thoại admin
  const ADMIN_ZALO = '0388096589'; // Số Zalo admin

  const handleCallAdmin = () => {
    Linking.openURL(`tel:${ADMIN_PHONE}`);
  };

  const handleContactZalo = () => {
    // Zalo deep link format: https://zalo.me/[phone_number]
    Linking.openURL(`https://zalo.me/${ADMIN_ZALO}`);
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Icon */}
          <View style={styles.iconContainer}>
            <Icon name="lock-closed" size={60} color={COLORS.mainTabExamRed} />
          </View>

          {/* Title */}
          <Text style={styles.title}>Tài khoản bị khoá</Text>

          {/* Message */}
          <Text style={styles.message}>
            Tài khoản của bạn đã bị khoá do gói bạn đăng ký đã hết hạn. Vui
            lòng liên hệ Admin để tiếp tục sử dụng các tính năng nhé!
          </Text>

          {/* Buttons */}
          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={[styles.button, styles.callButton]}
              onPress={handleCallAdmin}>
              <Icon name="call" size={20} color="#fff" />
              <Text style={styles.buttonText}>Gọi điện</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.zaloButton]}
              onPress={handleContactZalo}>
              <Icon name="chatbubble-ellipses" size={20} color="#fff" />
              <Text style={styles.buttonText}>Liên hệ Zalo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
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
});

export default SubscriptionExpiredModal;
