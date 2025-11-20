import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {COLORS} from '@utils/constants';
import AuthApiService from '@services/AuthApiService';
import {AuthContext} from '../../context/AuthContext';

const AdminProfileScreen = () => {
  const navigation = useNavigation();
  const authContext = React.useContext(AuthContext);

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
            authContext.logout();
          } catch (error) {
            console.error('Logout error:', error);
            Alert.alert('Lỗi', 'Không thể đăng xuất');
          }
        },
      },
    ]);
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
            Alert.alert(
              'Thông báo',
              'Tính năng xóa tài khoản đang được phát triển',
            );
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.mainTabExamRed}
      /> */}

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Cá Nhân</Text>
          <Text style={styles.subtitle}>Quản lý tài khoản admin</Text>
        </View>

        <View style={styles.menuContainer}>
          {/* Account Management */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={handleDeleteAccount}>
            <View style={styles.menuLeft}>
              <Ionicons
                name="person-remove-outline"
                size={24}
                color="#FF6B6B"
              />
              <Text style={[styles.menuText, {color: '#FF6B6B'}]}>
                Xóa tài khoản
              </Text>
            </View>
            <Ionicons name="chevron-forward-outline" size={20} color="#999" />
          </TouchableOpacity>

          {/* Logout */}
          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <View style={styles.menuLeft}>
              <Ionicons
                name="log-out-outline"
                size={24}
                color={COLORS.mainTabExamRed}
              />
              <Text style={[styles.menuText, {color: COLORS.mainTabExamRed}]}>
                Đăng xuất
              </Text>
            </View>
            <Ionicons name="chevron-forward-outline" size={20} color="#999" />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  menuContainer: {
    flex: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    marginBottom: 12,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuText: {
    fontSize: 16,
    marginLeft: 15,
    fontWeight: '500',
  },
});

export default AdminProfileScreen;
