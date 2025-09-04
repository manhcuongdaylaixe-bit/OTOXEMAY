import {COLORS} from '@utils/constants';
import React, {useState, useEffect} from 'react';
import {
  Alert,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

import {licenseMapName} from '@data/Onboading';

import DeleteAllDataModal from '@components/DeleteAllDataModal';
import {useLicense} from '@hooks/useLicense';
import {deleteAllData} from '@myservice/examService';
import {useNavigation} from '@react-navigation/native';
import {useRealm} from '@realm/react';
import ToastService from '@utils/toast';
import {useTypeHe} from '@hooks/useTypeHe';
import {AuthService, PhoneAuthService} from '../../firebase';

export default function SettingsScreen() {
  const realm = useRealm();
  const navigation = useNavigation();
  const licenseValue = useLicense();
  const heValue = useTypeHe();
  const insets = useSafeAreaInsets();

  const [showDeleteAllData, setShowDeleteAllData] = useState(false);
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    const checkAuthState = async () => {
      try {
        const currentUser = AuthService.getCurrentUser();
        if (currentUser) {
          const profileResult = await PhoneAuthService.checkUserProfile(currentUser.uid);
          if (profileResult.exists) {
            setUser(currentUser);
            setUserProfile(profileResult.userData);
          }
        }
      } catch (error) {
        console.error('Error checking auth state:', error);
      }
    };

    checkAuthState();

    // Listen for auth state changes
    const unsubscribe = AuthService.onAuthStateChanged((user) => {
      if (!user) {
        setUser(null);
        setUserProfile(null);
      } else {
        checkAuthState();
      }
    });

    return unsubscribe;
  }, []);

  const handleDeleteAllData = async () => {
    try {
      await deleteAllData(realm);
      setShowDeleteAllData(false);
      ToastService.showSuccess('Xóa dữ liệu thành công!');
    } catch (error) {
      console.error(error);
      setShowDeleteAllData(false);
      ToastService.showError('Xóa dữ liệu thất bại!');
    }
  };

  const handleOpenFacebook = () => {
    const facebookUrl = 'https://www.facebook.com/groups/hoclaiotoxemay';
    Linking.openURL(facebookUrl).catch(err => {
      console.error('Không thể mở link Facebook:', err);
      ToastService.showError('Không thể mở link Facebook');
    });
  };

  const handleRateApp = () => {
    // iOS App ID là số, Android package name là string có dấu chấm
    const iosAppId = '6747442381'; // Thay bằng App ID số từ App Store Connect
    const androidPackageName = 'com.otoxemay'; // Package name từ build.gradle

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
          // Fallback to web URL if store app not available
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

  const handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc muốn đăng xuất?',
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Đăng xuất',
          style: 'destructive',
          onPress: async () => {
            try {
              await AuthService.signOut();
              ToastService.showSuccess('Đăng xuất thành công');
              
              // Reset navigation to root to ensure user goes back to initial state
              navigation.reset({
                index: 0,
                routes: [{name: 'Main'}], // This will trigger MainNavigator to re-evaluate auth state
              });
            } catch (error) {
              console.error('Logout error:', error);
              ToastService.showError('Không thể đăng xuất');
            }
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Xóa tài khoản',
      'Bạn có chắc muốn xóa tài khoản? Hành động này không thể hoàn tác.',
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            // TODO: Implement delete account functionality
            ToastService.showError('Tính năng xóa tài khoản đang được phát triển');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <DeleteAllDataModal
        visible={showDeleteAllData}
        onCancel={() => setShowDeleteAllData(false)}
        onSubmit={handleDeleteAllData}
      />

      {/* Header cố định với nền đỏ */}
      <View style={[styles.fixedHeader, {paddingTop: insets.top}]}>
        <View style={styles.headerContent}></View>
      </View>

      {/* Phần chứa avatar và user info với nền trắng */}
      <View style={styles.profileContainer}>
        {/* Avatar section chồng lên */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <Image
              source={require('@assets/avatar/Thay-Cuong.png')}
              style={styles.avatar}
            />
          </View>
        </View>

        {/* Phần thông tin user */}
        <View style={styles.userInfo}>
          {user && userProfile && (
            <Text style={styles.userName}>{userProfile.fullName || 'Người dùng'}</Text>
          )}
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              HẠNG {licenseMapName[licenseValue]}
            </Text>
          </View>
        </View>
      </View>

      {/* Phần scroll chỉ cho các section */}
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {paddingBottom: insets.bottom + 100},
        ]}>
        {/* QUẢN LÝ TÀI KHOẢN */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>QUẢN LÝ TÀI KHOẢN</Text>
          {!user ? (
            <SettingItem
              label="Đăng nhập"
              icon="log-in-outline"
              handlePress={() => navigation.navigate('LoginScreen')}
              isFirst={true}
            />
          ) : (
            <>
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
                isFirst={true}
              />
            </>
          )}
          <SettingItem
            label="Đổi hệ"
            icon="sync-outline"
            value={heValue === 1 ? 'Dân Sự' : 'Công An'}
            handlePress={() => {
              navigation.navigate('ChangeHE', {
                heValue: heValue,
                isSetting: true,
              });
            }}
          />
          <SettingItem
            label="Đổi hạng GPLX"
            icon="sync-outline"
            value={licenseMapName[licenseValue]}
            handlePress={() => {
              navigation.navigate('ChangeLicense', {
                licenseValue: licenseValue,
                save: true,
              });
            }}
          />
        </View>

        {/* QUẢN LÝ DỮ LIỆU */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>QUẢN LÝ DỮ LIỆU</Text>
          <SettingItem
            label="Xóa dữ liệu học"
            icon="trash-outline"
            handlePress={() => setShowDeleteAllData(true)}
            isRed={true}
            isFirst={true}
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
            label="Liên hệ hỗ trợ"
            icon="call-outline"
            handlePress={() => {
              navigation.navigate('SupportScreen');
            }}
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
}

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

function SettingItemSwitch({label, icon, value, onValueChange}) {
  return (
    <View style={styles.item}>
      <View style={styles.left}>
        <Icon name={icon} size={22} color="#666" style={{marginRight: 12}} />
        <Text style={styles.label}>{label}</Text>
      </View>
      <Switch value={value} onValueChange={onValueChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.mainTabExamRed,
  },
  fixedHeader: {
    backgroundColor: COLORS.mainTabExamRed,
    height: '15%', // Header chiếm 15% màn hình
    justifyContent: 'flex-start',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  editButton: {
    padding: 5,
  },
  profileContainer: {
    backgroundColor: '#fff',
    position: 'relative',
  },
  avatarSection: {
    alignItems: 'center',
    marginTop: -40, // Avatar chồng lên header
    marginBottom: 5,
    zIndex: 10,
  },
  avatarContainer: {
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  userInfo: {
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333', // Đổi về màu đen vì nền trắng
    marginBottom: 8,
  },
  badge: {
    backgroundColor: '#666',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  scrollContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    paddingBottom: 0,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 20,
    marginHorizontal: 20,
  },
  section: {
    backgroundColor: 'white',
    marginBottom: 0,
  },
  item: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  itemFirst: {
    borderTopColor: '#eee',
    borderTopWidth: 1,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    color: '#333',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  value: {
    marginRight: 6,
    fontSize: 14,
    color: '#555',
  },
});
