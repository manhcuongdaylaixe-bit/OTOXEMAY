import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import {COLORS} from '@utils/constants';

const APP_LINKS = {
  ios: 'https://apps.apple.com/app/otoxemay/id123456789', // Replace with actual iOS App Store link
  android: 'https://play.google.com/store/apps/details?id=com.otoxemay', // Replace with actual Android link
};

const AppShareQRSection = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Giới thiệu app cho bạn bè</Text>
      <Text style={styles.subtitle}>
        Quét mã QR để tải app OTOXEMAY
      </Text>
      
      <View style={styles.qrContainer}>
        {/* iOS QR Code */}
        <View style={styles.qrItem}>
          <View style={styles.qrWrapper}>
            <QRCode
              value={APP_LINKS.ios}
              size={100}
              backgroundColor="white"
              color="black"
            />
          </View>
          <Text style={styles.platformLabel}>iOS</Text>
        </View>

        {/* Android QR Code */}
        <View style={styles.qrItem}>
          <View style={styles.qrWrapper}>
            <QRCode
              value={APP_LINKS.android}
              size={100}
              backgroundColor="white"
              color="black"
            />
          </View>
          <Text style={styles.platformLabel}>Android</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  qrContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  qrItem: {
    alignItems: 'center',
  },
  qrWrapper: {
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  platformLabel: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.mainTabExamRed,
  },
});

export default AppShareQRSection;
