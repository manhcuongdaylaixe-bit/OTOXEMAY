import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Clipboard,
} from 'react-native';
import Toast from 'react-native-toast-message';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {COLORS} from '@utils/constants';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AdminApiService from '../../services/AdminApiService';

const StudentListScreen = ({navigation}) => {
  const insets = useSafeAreaInsets();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(null);

  const fetchStudents = async (pageNum = 1, searchText = '', isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const response = await AdminApiService.getStudents(pageNum, 20, searchText);
      const newStudents = response.data || [];
      
      if (pageNum === 1) {
        setStudents(newStudents);
      } else {
        setStudents(prev => [...prev, ...newStudents]);
      }
      
      setHasMore(newStudents.length === 20);
      setPage(pageNum);
    } catch (error) {
      console.error('Failed to fetch students:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleRefresh = useCallback(() => {
    fetchStudents(1, search, true);
  }, [search]);

  const handleLoadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      fetchStudents(page + 1, search);
    }
  }, [loadingMore, hasMore, page, search]);

  const handleSearch = useCallback((text) => {
    setSearch(text);
    // Debounce search
    const timer = setTimeout(() => {
      fetchStudents(1, text);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleResetPassword = async (student) => {
    Alert.alert(
      'Đặt lại mật khẩu',
      `Bạn có chắc muốn đặt lại mật khẩu cho ${student.name || 'học viên này'}?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Đặt lại',
          style: 'destructive',
          onPress: async () => {
            try {
              setResettingPassword(student._id);
              const response = await AdminApiService.resetPassword(student._id);
              const newPassword = response.data?.newPassword;
              
              if (newPassword) {
                Alert.alert(
                  'Mật khẩu mới',
                  `Mật khẩu mới của ${student.name || 'học viên'}:\n\n${newPassword}\n\nBấm "Sao chép" để copy và gửi qua Zalo.`,
                  [
                    {text: 'Đóng'},
                    {
                      text: 'Sao chép',
                      onPress: () => {
                        Clipboard.setString(newPassword);
                        Toast.show({
                          type: 'success',
                          text1: 'Đã sao chép mật khẩu',
                        });
                      },
                    },
                  ],
                );
              } else {
                Toast.show({
                  type: 'success',
                  text1: 'Đặt lại mật khẩu thành công',
                });
              }
            } catch (error) {
              Toast.show({
                type: 'error',
                text1: 'Đặt lại mật khẩu thất bại',
                text2: error.response?.data?.error || 'Có lỗi xảy ra',
              });
            } finally {
              setResettingPassword(null);
            }
          },
        },
      ],
    );
  };

  const renderStudentItem = ({item}) => (
    <View style={styles.itemContainer}>
      <View style={styles.itemHeader}>
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>
            {item.name ? item.name.charAt(0).toUpperCase() : 'S'}
          </Text>
        </View>
        <View style={styles.itemContent}>
          <Text style={styles.itemName}>{item.name || 'Học viên'}</Text>
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={14} color="#666" />
            <Text style={styles.itemPhone}>{item.phone}</Text>
          </View>
          {item.address && (
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={14} color="#666" />
              <Text style={styles.itemAddress}>{item.address}</Text>
            </View>
          )}
        </View>
      </View>
      {/* Reset Password Button */}
      <TouchableOpacity
        style={styles.resetPasswordButton}
        onPress={() => handleResetPassword(item)}
        disabled={resettingPassword === item._id}>
        {resettingPassword === item._id ? (
          <ActivityIndicator size="small" color={COLORS.mainTabExamRed} />
        ) : (
          <>
            <Ionicons name="key-outline" size={14} color={COLORS.mainTabExamRed} />
            <Text style={styles.resetPasswordButtonText}>Đặt lại mật khẩu</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.loadingMore}>
        <ActivityIndicator size="small" color={COLORS.mainTabExamRed} />
      </View>
    );
  };

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="school-outline" size={60} color="#ccc" />
      <Text style={styles.emptyText}>Chưa có học viên nào</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.mainTabExamRed} translucent={false} />

      {/* Header */}
      <View style={[styles.header, {paddingTop: insets.top}]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Ionicons
            name="chevron-back-outline"
            size={24}
            color="#fff"
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Danh sách Học viên</Text>
        <View style={{width: 24}} />
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <Ionicons name="search-outline" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm theo tên hoặc SĐT..."
            placeholderTextColor="#999"
            value={search}
            onChangeText={handleSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.mainTabExamRed} />
        </View>
      ) : (
        <FlatList
          data={students}
          renderItem={renderStudentItem}
          keyExtractor={item => item._id}
          contentContainerStyle={[styles.listContent, {paddingBottom: insets.bottom + 20}]}
          ListEmptyComponent={renderEmptyList}
          ListFooterComponent={renderFooter}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.mainTabExamRed]}
            />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: COLORS.mainTabExamRed,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  searchContainer: {
    padding: 12,
    backgroundColor: '#fff',
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: '#333',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 12,
    paddingBottom: 20,
  },
  itemContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.mainTabExamRed,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  itemPhone: {
    fontSize: 13,
    color: '#666',
    marginLeft: 6,
  },
  itemAddress: {
    fontSize: 12,
    color: '#999',
    marginLeft: 6,
    flex: 1,
  },
  loadingMore: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resetPasswordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: COLORS.mainTabExamRed,
    borderRadius: 6,
    backgroundColor: '#fff',
  },
  resetPasswordButtonText: {
    marginLeft: 6,
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.mainTabExamRed,
  },
});

export default StudentListScreen;
