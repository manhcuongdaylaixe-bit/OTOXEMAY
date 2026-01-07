import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Linking,
  Modal,
  Switch,
  Alert,
  Clipboard,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {COLORS} from '@utils/constants';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AdminApiService from '../../services/AdminApiService';
import {getSubscriptionDuration} from '@utils/subscriptionHelper';
import Toast from 'react-native-toast-message';

const TeacherListScreen = ({navigation}) => {
  const insets = useSafeAreaInsets();
  
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  
  // Extension modal state
  const [extensionModalVisible, setExtensionModalVisible] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [selectedDuration, setSelectedDuration] = useState(90);
  const [extending, setExtending] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(null);
  const [resettingPassword, setResettingPassword] = useState(null);

  const fetchTeachers = async (pageNum = 1, searchText = '', isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const response = await AdminApiService.getTeachers(pageNum, 20, searchText);
      const newTeachers = response.data || [];
      
      if (pageNum === 1) {
        setTeachers(newTeachers);
      } else {
        setTeachers(prev => [...prev, ...newTeachers]);
      }
      
      setHasMore(newTeachers.length === 20);
      setPage(pageNum);
    } catch (error) {
      console.error('Failed to fetch teachers:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const handleSearch = useCallback((text) => {
    setSearch(text);
    const timer = setTimeout(() => {
      fetchTeachers(1, text);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleLoadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      fetchTeachers(page + 1, search);
    }
  }, [loadingMore, hasMore, page, search]);

  const formatSubscriptionEndDate = (subscription) => {
    if (!subscription?.endDate) return '';
    const date = new Date(subscription.endDate);
    return date.toLocaleDateString('vi-VN');
  };

  const handleOpenExtensionModal = (teacher) => {
    setSelectedTeacher(teacher);
    setSelectedDuration(90);
    setExtensionModalVisible(true);
  };

  const handleCloseExtensionModal = () => {
    setExtensionModalVisible(false);
    setSelectedTeacher(null);
    setSelectedDuration(90);
  };

  const handleConfirmExtension = async () => {
    if (!selectedTeacher || extending) return;
    
    try {
      setExtending(true);
      const response = await AdminApiService.extendSubscription(
        selectedTeacher._id,
        selectedDuration
      );
      
      const updatedTeacher = response.data.user;
      setTeachers(prev => 
        prev.map(t => t._id === selectedTeacher._id ? {...t, ...updatedTeacher} : t)
      );
      
      const durationText = {
        15: '15 ngày dùng thử',
        90: '3 tháng',
        180: '6 tháng',
        365: '1 năm',
      };
      
      Toast.show({
        type: 'success',
        text1: 'Gia hạn thành công',
        text2: `Đã gia hạn ${durationText[selectedDuration]} cho ${selectedTeacher.name || 'giáo viên'}`,
      });
      
      handleCloseExtensionModal();
    } catch (error) {
      console.error('Failed to extend subscription:', error);
      Toast.show({
        type: 'error',
        text1: 'Gia hạn thất bại',
        text2: error.response?.data?.error || 'Có lỗi xảy ra, vui lòng thử lại',
      });
    } finally {
      setExtending(false);
    }
  };

  const durationOptions = [
    {label: 'Dùng thử (15 ngày)', value: 15},
    {label: '3 Tháng', value: 90},
    {label: '6 Tháng', value: 180},
    {label: '1 Năm', value: 365},
  ];
  
  // Check if teacher needs trial option (no subscription or expired)
  const needsTrialOption = (teacher) => {
    if (!teacher?.subscription) return true;
    if (!teacher.subscription.endDate) return true;
    const now = new Date();
    const endDate = new Date(teacher.subscription.endDate);
    return endDate < now;
  };

  const handleToggleStatus = async (teacher) => {
    const newStatus = teacher.status === 'active' ? 'inactive' : 'active';
    const actionText = newStatus === 'inactive' ? 'khoá' : 'mở khoá';
    
    try {
      setTogglingStatus(teacher._id);
      await AdminApiService.updateUserStatus(teacher._id, newStatus);
      
      setTeachers(prev => 
        prev.map(t => t._id === teacher._id ? {...t, status: newStatus} : t)
      );
      
      Toast.show({
        type: 'success',
        text1: `Đã ${actionText} tài khoản`,
        text2: teacher.name || 'Giáo viên',
      });
    } catch (error) {
      console.error('Failed to toggle status:', error);
      Toast.show({
        type: 'error',
        text1: `${actionText.charAt(0).toUpperCase() + actionText.slice(1)} thất bại`,
        text2: error.response?.data?.error || 'Có lỗi xảy ra',
      });
    } finally {
      setTogglingStatus(null);
    }
  };

  const handleResetPassword = async (teacher) => {
    Alert.alert(
      'Đặt lại mật khẩu',
      `Bạn có chắc muốn đặt lại mật khẩu cho ${teacher.name || 'giáo viên này'}?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Đặt lại',
          style: 'destructive',
          onPress: async () => {
            try {
              setResettingPassword(teacher._id);
              const response = await AdminApiService.resetPassword(teacher._id);
              const newPassword = response.data?.newPassword;
              
              if (newPassword) {
                Alert.alert(
                  'Mật khẩu mới',
                  `Mật khẩu mới của ${teacher.name || 'giáo viên'}:\n\n${newPassword}\n\nBấm "Sao chép" để copy và gửi qua Zalo.`,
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

  const getExpectedExpirationDate = () => {
    if (!selectedTeacher) return '';
    
    const startDate = selectedTeacher?.subscription?.endDate 
      ? new Date(selectedTeacher.subscription.endDate) > new Date()
        ? new Date(selectedTeacher.subscription.endDate)
        : new Date()
      : new Date();
    
    const expectedDate = new Date(startDate.getTime() + selectedDuration * 24 * 60 * 60 * 1000);
    return expectedDate.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit', 
      year: 'numeric',
    });
  };

  const renderTeacherItem = ({item}) => (
    <View style={styles.teacherCard}>
      <View style={styles.teacherHeader}>
        <View style={styles.teacherInfo}>
          <View style={styles.teacherNameRow}>
            <Text style={styles.teacherName}>{item.name || 'Chưa cập nhật'}</Text>
            {item.status === 'active' && item.subscription?.type && (
              <View style={[
                styles.subscriptionTypeBadge,
                item.subscription.type === 'trial' ? styles.trialBadge : styles.proBadge
              ]}>
                <Text style={[
                  styles.subscriptionTypeBadgeText,
                  item.subscription.type === 'trial' ? styles.trialBadgeText : styles.proBadgeText
                ]}>
                  {item.subscription.type === 'trial' ? 'Dùng thử' : 'PRO'}
                </Text>
              </View>
            )}
          </View>
          <View style={[
            styles.statusBadge,
            item.status === 'active' ? styles.statusActive : styles.statusInactive
          ]}>
            <Text style={[
              styles.statusText,
              item.status === 'active' ? styles.statusTextActive : styles.statusTextInactive
            ]}>
              {item.status === 'active' ? 'Hoạt động' : 'Tạm dừng'}
            </Text>
          </View>
        </View>
      </View>
      
      <TouchableOpacity 
        style={styles.infoRow}
        onPress={() => Linking.openURL(`tel:${item.phone}`)}>
        <Ionicons name="call-outline" size={16} color="#666" />
        <Text style={styles.infoText}>{item.phone}</Text>
      </TouchableOpacity>
      
      {item.teachingArea && (
        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={16} color="#666" />
          <Text style={styles.infoText}>{item.teachingArea}</Text>
        </View>
      )}
      
      {item.subscription && item.subscription.endDate ? (
        <View style={styles.subscriptionRow}>
          <View style={styles.subscriptionDateRow}>
            <Ionicons name="calendar-outline" size={16} color="#666" />
            <Text style={styles.subscriptionDateText}>
              Ngày đến hạn: {formatSubscriptionEndDate(item.subscription)}
            </Text>
          </View>
          
          <View style={styles.subscriptionActions}>
            <View style={styles.subscriptionBadge}>
              <Text style={styles.subscriptionBadgeText}>
                {getSubscriptionDuration(item.subscription)}
              </Text>
            </View>
            <TouchableOpacity 
              style={styles.extendButton}
              onPress={() => handleOpenExtensionModal(item)}>
              <Ionicons name="time-outline" size={16} color={COLORS.mainTabExamRed} />
              <Text style={styles.extendButtonText}>Gia hạn</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.subscriptionRowInactive}>
          <View style={styles.subscriptionDateRowInactive}>
            <Ionicons name="alert-circle-outline" size={16} color="#dc3545" />
            <Text style={[styles.subscriptionDateText, {color: '#dc3545'}]}>
              Chưa có gói đăng ký
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.extendButton}
            onPress={() => handleOpenExtensionModal(item)}>
            <Ionicons name="add-circle-outline" size={16} color={COLORS.mainTabExamRed} />
            <Text style={styles.extendButtonText}>Kích hoạt</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {/* Lock Account Switch */}
      <View style={styles.lockAccountRow}>
        <View style={styles.lockAccountInfo}>
          <Ionicons 
            name={item.status === 'active' ? 'lock-open-outline' : 'lock-closed-outline'} 
            size={18} 
            color={item.status === 'active' ? '#28a745' : '#dc3545'} 
          />
          <Text style={styles.lockAccountText}>
            {item.status === 'active' ? 'Tài khoản đang hoạt động' : 'Tài khoản đã bị khoá'}
          </Text>
        </View>
        {togglingStatus === item._id ? (
          <ActivityIndicator size="small" color={COLORS.mainTabExamRed} />
        ) : (
          <Switch
            value={item.status === 'active'}
            onValueChange={() => handleToggleStatus(item)}
            trackColor={{false: '#dc3545', true: '#28a745'}}
            thumbColor="#fff"
            ios_backgroundColor="#dc3545"
          />
        )}
      </View>

      {/* Reset Password Button - only show for active accounts */}
      {item.status === 'active' && (
        <TouchableOpacity
          style={styles.resetPasswordButton}
          onPress={() => handleResetPassword(item)}
          disabled={resettingPassword === item._id}>
          {resettingPassword === item._id ? (
            <ActivityIndicator size="small" color={COLORS.mainTabExamRed} />
          ) : (
            <>
              <Ionicons name="key-outline" size={16} color={COLORS.mainTabExamRed} />
              <Text style={styles.resetPasswordButtonText}>Đặt lại mật khẩu</Text>
            </>
          )}
        </TouchableOpacity>
      )}
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="people-outline" size={60} color="#ccc" />
      <Text style={styles.emptyText}>Chưa có giáo viên nào</Text>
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

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.mainTabExamRed} />
      
      {/* Header */}
      <View style={[styles.header, {paddingTop: insets.top}]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Ionicons name="chevron-back-outline" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Danh sách Giáo viên</Text>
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
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.mainTabExamRed} />
        </View>
      ) : (
        <FlatList
          data={teachers}
          renderItem={renderTeacherItem}
          keyExtractor={item => item._id}
          contentContainerStyle={[styles.listContent, {paddingBottom: insets.bottom + 20}]}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchTeachers(1, search, true)}
              colors={[COLORS.mainTabExamRed]}
            />
          }
        />
      )}
      
      {/* Extension Modal */}
      <Modal
        visible={extensionModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCloseExtensionModal}>
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={handleCloseExtensionModal}>
          <TouchableOpacity 
            style={styles.modalContent}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Gia hạn tài khoản</Text>
            <Text style={styles.modalSubtitle}>
              {selectedTeacher?.name || 'Chưa cập nhật'}
            </Text>
            
            <Text style={styles.modalLabel}>Chọn thời gian gia hạn:</Text>
            <View style={styles.durationOptions}>
              {durationOptions
                .filter(option => option.value === 15 ? needsTrialOption(selectedTeacher) : true)
                .map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.durationOption,
                    selectedDuration === option.value && styles.durationOptionActive,
                  ]}
                  onPress={() => setSelectedDuration(option.value)}>
                  <Text style={[
                    styles.durationOptionText,
                    selectedDuration === option.value && styles.durationOptionTextActive,
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {selectedDuration && (
              <View style={styles.expectedDateContainer}>
                <Text style={styles.expectedDateLabel}>Ngày đến hạn dự kiến:</Text>
                <Text style={styles.expectedDateValue}>{getExpectedExpirationDate()}</Text>
              </View>
            )}
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.modalCancelButton}
                onPress={handleCloseExtensionModal}
                disabled={extending}>
                <Text style={styles.modalCancelButtonText}>Huỷ</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalConfirmButton, extending && styles.modalButtonDisabled]}
                onPress={handleConfirmExtension}
                disabled={extending}>
                {extending ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.modalConfirmButtonText}>OK</Text>
                )}
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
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
    paddingVertical: 16,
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
    borderWidth: 1,
    borderColor: '#eee',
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
  },
  teacherCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  teacherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  teacherInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  teacherName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  teacherNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  subscriptionTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  trialBadge: {
    backgroundColor: '#fff3cd',
  },
  proBadge: {
    backgroundColor: '#d4edda',
  },
  subscriptionTypeBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  trialBadgeText: {
    color: '#856404',
  },
  proBadgeText: {
    color: '#155724',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusActive: {
    backgroundColor: '#d4edda',
  },
  statusInactive: {
    backgroundColor: '#f5f5f5',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  statusTextActive: {
    color: '#28a745',
  },
  statusTextInactive: {
    color: '#666',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  subscriptionRow: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  subscriptionRowInactive: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  subscriptionDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  subscriptionDateRowInactive: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  subscriptionDateText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 8,
  },
  subscriptionActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subscriptionBadge: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  subscriptionBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  extendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.mainTabExamRed,
    gap: 6,
  },
  extendButtonText: {
    color: COLORS.mainTabExamRed,
    fontSize: 13,
    fontWeight: '600',
  },
  lockAccountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  lockAccountInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lockAccountText: {
    fontSize: 13,
    color: '#666',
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
  loadingMore: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '85%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  modalLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    marginBottom: 12,
  },
  durationOptions: {
    gap: 10,
    marginBottom: 24,
  },
  durationOption: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    borderWidth: 2,
    borderColor: '#f5f5f5',
  },
  durationOptionActive: {
    backgroundColor: '#ffe5e5',
    borderColor: COLORS.mainTabExamRed,
  },
  durationOptionTrial: {
    backgroundColor: '#e8f5e9',
    borderColor: '#4caf50',
  },
  durationOptionText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '500',
    textAlign: 'center',
  },
  durationOptionTextActive: {
    color: COLORS.mainTabExamRed,
    fontWeight: '600',
  },
  durationOptionTrialText: {
    color: '#2e7d32',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  modalCancelButtonText: {
    color: '#666',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  modalConfirmButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: COLORS.mainTabExamRed,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalButtonDisabled: {
    opacity: 0.7,
  },
  modalConfirmButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  expectedDateContainer: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  expectedDateLabel: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  expectedDateValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.mainTabExamRed,
  },
  resetPasswordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: COLORS.mainTabExamRed,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  resetPasswordButtonText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.mainTabExamRed,
  },
});

export default TeacherListScreen;
