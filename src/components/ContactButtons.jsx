import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {COLORS, ADMIN_PHONE} from '@utils/constants';

/**
 * ContactButtons - Reusable component for Call and Zalo contact buttons
 * @param {string} phone - Phone number to call/message (default: ADMIN_PHONE)
 * @param {string} callLabel - Label for call button (default: 'Gọi điện')
 * @param {string} zaloLabel - Label for Zalo button (default: 'Zalo')
 * @param {object} style - Additional container style
 */
const ContactButtons = ({
  phone = ADMIN_PHONE,
  callLabel = 'Gọi điện',
  zaloLabel = 'Zalo',
  style,
}) => {
  const handleCall = () => {
    Linking.openURL(`tel:${phone}`);
  };

  const handleZalo = () => {
    Linking.openURL(`https://zalo.me/${phone}`);
  };

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity style={[styles.button, styles.callButton]} onPress={handleCall}>
        <Icon name="call" size={18} color="#fff" />
        <Text style={styles.buttonText}>{callLabel}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, styles.zaloButton]} onPress={handleZalo}>
        <View style={styles.zaloIconWrapper}>
          <Image
            source={require('@assets/social/zalo_icon.png')}
            style={styles.zaloIcon}
          />
        </View>
        <Text style={styles.buttonText}>{zaloLabel}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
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
    fontSize: 14,
    fontWeight: '600',
  },
  zaloIconWrapper: {
    width: 18,
    height: 18,
    borderRadius: 4,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  zaloIcon: {
    width: 18,
    height: 18,
  },
});

export default ContactButtons;
