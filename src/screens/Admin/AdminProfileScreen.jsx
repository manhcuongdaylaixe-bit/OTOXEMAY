import React, {useContext} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  StatusBar,
  Linking,
  Platform,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import {COLORS} from '@utils/constants';
import AuthApiService from '@services/AuthApiService';
import ToastService from '@utils/toast';
import {AuthContext} from '../../context/AuthContext';
import {useAdminType} from '@hooks/useAdminType';
import LogoText from '@assets/Logo_Text_White.svg';

const AdminProfileScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const authContext = useContext(AuthContext);
  const {isAdmin, isTeacher, adminName} = useAdminType();

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [
      {
        text: 'Hủy',
        style: 'cancel',
      },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: async () => {
          try {
            await AuthApiService.logout();
            ToastService.showSuccess('Đăng xuất thành công');
            authContext.logout();
          } catch (error) {
            console.error('Logout error:', error);
            ToastService.showError('Không thể đăng xuất');
          }
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Xóa tài khoản',
      'Bạn có chắc muốn xóa tài khoản? Hành động này không thể hoàn tác. Tất cả dữ liệu của bạn sẽ bị xóa vĩnh viễn.',
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              if (!authContext.user?._id) {
                ToastService.showError('Không tìm thấy thông tin tài khoản');
                return;
              }

              // Xóa FCM token trước (khi user còn tồn tại và token còn valid)
              await AuthApiService.removeFcmToken();
              
              // Sau đó mới xóa tài khoản
              await AuthApiService.deleteAccount(authContext.user._id);
              
              // Hiển thị thông báo thành công
              ToastService.showSuccess('Tài khoản đã được xóa thành công');
              
              // Logout và clear storage
              authContext.signOut();
            } catch (error) {
              console.error('Delete account error:', error);
              const errorMessage = error.response?.data?.error || 'Không thể xóa tài khoản';
              ToastService.showError(errorMessage);
            }
          },
        },
      ],
    );
  };

  const handleOpenFacebook = () => {
    const facebookUrl = 'https://www.facebook.com/groups/hoclaiotoxemay';
    Linking.openURL(facebookUrl).catch(err => {
      console.error('Không thể mở link Facebook:', err);
      ToastService.showError('Không thể mở link Facebook');
    });
  };

  const handleRateApp = () => {
    const iosAppId = '6747442381';
    const androidPackageName = 'com.otoxemay';

    let url = '';

    if (Platform.OS === 'ios') {
      url = `itms-apps://itunes.apple.com/app/id${iosAppId}?action=write-review`;
    } else {
      url = `market://details?id=${androidPackageName}`;
    }

    Linking.canOpenURL(url)
      .then(supported => {
        if (supported) {
          return Linking.openURL(url);
        } else {
          const webUrl =
            Platform.OS === 'ios'
              ? `https://apps.apple.com/app/id${iosAppId}`
              : `https://play.google.com/store/apps/details?id=${androidPackageName}`;
          return Linking.openURL(webUrl);
        }
      })
      .catch(err => {
        ToastService.showError('Không thể mở cửa hàng ứng dụng');
      });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.mainTabExamRed} />

      {/* Header đơn giản */}
      <View
        style={{
          backgroundColor: COLORS.mainTabExamRed,
          flex: 0.1,
          borderBottomLeftRadius: 40,
          paddingVertical: 10,
          marginBottom: 20
        }}>
        <View
          style={{
            display: 'flex',
            marginTop: insets.top,
            paddingHorizontal: 25,
          }}>
          <LogoText height={24} />
        </View>
      </View>

      {/* Content */}
      <ScrollView
        style={{flex: 0.9}}
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: insets.bottom + 100}}
        >

        {/* QUẢN LÝ TÀI KHOẢN */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>QUẢN LÝ TÀI KHOẢN</Text>
          <SettingItem
            label="Đổi mật khẩu"
            icon="key-outline"
            handlePress={() => navigation.navigate('ChangePasswordScreen')}
            isFirst={true}
          />
          <SettingItem
            label="Đăng xuất"
            icon="log-out-outline"
            handlePress={handleLogout}
            isRed={true}
          />
          <SettingItem
            label="Xóa tài khoản"
            icon="person-remove-outline"
            handlePress={handleDeleteAccount}
            isRed={true}
          />
        </View>

        {/* HỖ TRỢ & CỘNG ĐỒNG */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>HỖ TRỢ & CỘNG ĐỒNG</Text>
          <SettingItem
            label="Nhóm hỏi đáp Facebook"
            icon="people-outline"
            handlePress={handleOpenFacebook}
            isFirst={true}
          />
          <SettingItem
            label="Giới thiệu app"
            icon="qr-code-outline"
            handlePress={() => navigation.navigate('AppShareScreen')}
          />
          <SettingItem
            label="Liên hệ hỗ trợ"
            icon="call-outline"
            handlePress={() => navigation.navigate('SupportScreen')}
          />
          <SettingItem
            label="Đánh giá app"
            icon="star-outline"
            handlePress={handleRateApp}
          />
        </View>
      </ScrollView>
    </View>
  );
};

function SettingItem({label, icon, value, handlePress, isRed, isFirst}) {
  return (
    <Pressable
      style={[styles.item, isFirst && styles.itemFirst]}
      onPress={handlePress}>
      <View style={styles.left}>
        <Icon
          name={icon}
          size={22}
          color={isRed ? COLORS.mainTabExamRed : '#666'}
          style={{marginRight: 12}}
        />
        <Text style={[styles.label, isRed && {color: COLORS.mainTabExamRed}]}>
          {label}
        </Text>
      </View>
      <View style={styles.right}>
        {value && <Text style={styles.value}>{value}</Text>}
        <Icon name="chevron-forward" size={18} color="#999" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  userInfo: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingTop: 40,
  },
  userName: {
    fontSize: 22,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  badge: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  section: {
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#999',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemFirst: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    fontSize: 15,
    color: '#333',
  },
  value: {
    fontSize: 14,
    color: '#999',
    marginRight: 8,
  },
});

export default AdminProfileScreen;
