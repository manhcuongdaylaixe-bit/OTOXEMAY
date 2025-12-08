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
  Switch,
  Linking,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {COLORS, ADMIN_PHONE} from '@utils/constants';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AdminApiService from '../../services/AdminApiService';

const TeacherManagementScreen = ({navigation}) => {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'list'
  
  // Pending teachers state
  const [pendingTeachers, setPendingTeachers] = useState([]);
  const [loadingPending, setLoadingPending] = useState(true);
  const [refreshingPending, setRefreshingPending] = useState(false);
  
  // Teachers list state
  const [teachers, setTeachers] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(true);
  const [refreshingTeachers, setRefreshingTeachers] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // Fetch pending teachers
  const fetchPendingTeachers = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshingPending(true);
      } else {
        setLoadingPending(true);
      }
      
      const response = await AdminApiService.getPendingTeachers(1, 50);
      setPendingTeachers(response.data || []);
    } catch (error) {
      console.error('Failed to fetch pending teachers:', error);
    } finally {
      setLoadingPending(false);
      setRefreshingPending(false);
    }
  };

  // Fetch approved teachers
  const fetchTeachers = async (pageNum = 1, searchText = '', isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshingTeachers(true);
      } else if (pageNum === 1) {
        setLoadingTeachers(true);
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
      setLoadingTeachers(false);
      setRefreshingTeachers(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'pending') {
      fetchPendingTeachers();
    } else {
      fetchTeachers();
    }
  }, [activeTab]);

  const handleApprove = async (userId) => {
    try {
      await AdminApiService.approveTeacher(userId);
      fetchPendingTeachers();
    } catch (error) {
      console.error('Failed to approve teacher:', error);
    }
  };

  const handleReject = async (userId) => {
    try {
      await AdminApiService.rejectTeacher(userId);
      fetchPendingTeachers();
    } catch (error) {
      console.error('Failed to reject teacher:', error);
    }
  };

  const handleContactZalo = (phone) => {
    Linking.openURL(`https://zalo.me/${phone}`);
  };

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

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatSubscriptionEndDate = (subscription) => {
    if (!subscription?.endDate) return '';
    const date = new Date(subscription.endDate);
    return date.toLocaleDateString('vi-VN');
  };

  const getSubscriptionDuration = (subscription) => {
    if (!subscription?.startDate || !subscription?.endDate) return '';
    const start = new Date(subscription.startDate);
    const end = new Date(subscription.endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const months = Math.round(days / 30);
    return `${months} Tháng`;
  };

  // Render pending teacher item
  const renderPendingItem = ({item}) => (
    <View style={styles.pendingCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.teacherName}>{item.name || 'Chưa cập nhật'}</Text>
        <Text style={styles.dateText}>{formatDate(item.createdAt)}</Text>
      </View>
      
      <View style={styles.infoRow}>
        <Ionicons name="call-outline" size={16} color={COLORS.mainTabExamRed} />
        <Text style={styles.infoText}>{item.phone}</Text>
      </View>
      
      {item.birthYear && (
        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={16} color={COLORS.mainTabExamRed} />
          <Text style={styles.infoText}>Năm sinh: {item.birthYear}</Text>
        </View>
      )}
      
      {item.address && (
        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={16} color={COLORS.mainTabExamRed} />
          <Text style={styles.infoText}>{item.address}</Text>
        </View>
      )}
      
      <TouchableOpacity 
        style={styles.zaloButton}
        onPress={() => handleContactZalo(item.phone)}>
        <Ionicons name="chatbubble-ellipses-outline" size={16} color="#fff" />
        <Text style={styles.zaloButtonText}>Liên hệ zalo</Text>
      </TouchableOpacity>
      
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={styles.rejectButton}
          onPress={() => handleReject(item._id)}>
          <Ionicons name="close" size={18} color="#666" />
          <Text style={styles.rejectButtonText}>Từ chối</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.approveButton}
          onPress={() => handleApprove(item._id)}>
          <Ionicons name="checkmark" size={18} color="#fff" />
          <Text style={styles.approveButtonText}>Chấp nhận</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Render teacher list item
  const renderTeacherItem = ({item}) => (
    <View style={styles.teacherCard}>
      <View style={styles.teacherHeader}>
        <View style={styles.teacherInfo}>
          <Text style={styles.teacherName}>{item.name || 'Chưa cập nhật'}</Text>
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
        <Switch
          value={item.status === 'active'}
          trackColor={{false: '#ccc', true: COLORS.mainTabExamRed}}
          thumbColor="#fff"
          onValueChange={() => {}}
        />
      </View>
      
      <View style={styles.infoRow}>
        <Ionicons name="call-outline" size={16} color="#666" />
        <Text style={styles.infoText}>{item.phone}</Text>
      </View>
      
      {item.address && (
        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={16} color="#666" />
          <Text style={styles.infoText}>{item.address}</Text>
        </View>
      )}
      
      {item.subscription && (
        <View style={styles.subscriptionRow}>
          <View style={styles.subscriptionBadge}>
            <Text style={styles.subscriptionBadgeText}>
              {getSubscriptionDuration(item.subscription)}
            </Text>
          </View>
          <View style={styles.subscriptionInfo}>
            <Ionicons name="calendar-outline" size={14} color="#666" />
            <Text style={styles.subscriptionDateText}>
              Ngày đến hạn:{'\n'}{formatSubscriptionEndDate(item.subscription)}
            </Text>
          </View>
          <TouchableOpacity style={styles.detailButton}>
            <Ionicons name="eye-outline" size={16} color="#666" />
            <Text style={styles.detailButtonText}>Chi tiết</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const renderEmptyPending = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="document-outline" size={60} color="#ccc" />
      <Text style={styles.emptyText}>Không có hồ sơ chờ duyệt</Text>
    </View>
  );

  const renderEmptyTeachers = () => (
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
        <Text style={styles.headerTitle}>Quản lý Giáo viên</Text>
        <View style={{width: 24}} />
      </View>
      
      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'pending' && styles.tabActive]}
          onPress={() => setActiveTab('pending')}>
          <Text style={[styles.tabText, activeTab === 'pending' && styles.tabTextActive]}>
            Hồ sơ chờ duyệt
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'list' && styles.tabActive]}
          onPress={() => setActiveTab('list')}>
          <Text style={[styles.tabText, activeTab === 'list' && styles.tabTextActive]}>
            Danh sách giáo viên
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Content */}
      {activeTab === 'pending' ? (
        loadingPending ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.mainTabExamRed} />
          </View>
        ) : (
          <FlatList
            data={pendingTeachers}
            renderItem={renderPendingItem}
            keyExtractor={item => item._id}
            contentContainerStyle={[styles.listContent, {paddingBottom: insets.bottom + 20}]}
            ListEmptyComponent={renderEmptyPending}
            refreshControl={
              <RefreshControl
                refreshing={refreshingPending}
                onRefresh={() => fetchPendingTeachers(true)}
                colors={[COLORS.mainTabExamRed]}
              />
            }
          />
        )
      ) : (
        <>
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
            <TouchableOpacity style={styles.filterButton}>
              <Ionicons name="filter-outline" size={22} color="#666" />
            </TouchableOpacity>
          </View>
          
          {loadingTeachers ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.mainTabExamRed} />
            </View>
          ) : (
            <FlatList
              data={teachers}
              renderItem={renderTeacherItem}
              keyExtractor={item => item._id}
              contentContainerStyle={[styles.listContent, {paddingBottom: insets.bottom + 20}]}
              ListEmptyComponent={renderEmptyTeachers}
              ListFooterComponent={renderFooter}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.5}
              refreshControl={
                <RefreshControl
                  refreshing={refreshingTeachers}
                  onRefresh={() => fetchTeachers(1, search, true)}
                  colors={[COLORS.mainTabExamRed]}
                />
              }
            />
          )}
        </>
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
    paddingVertical: 16,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: COLORS.mainTabExamRed,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  tabTextActive: {
    color: COLORS.mainTabExamRed,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    gap: 10,
  },
  searchInputWrapper: {
    flex: 1,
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
  filterButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 12,
  },
  // Pending card styles
  pendingCard: {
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  teacherName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  dateText: {
    fontSize: 12,
    color: '#999',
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
  zaloButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0068FF',
    borderRadius: 8,
    paddingVertical: 10,
    marginTop: 8,
    marginBottom: 12,
    gap: 6,
  },
  zaloButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  rejectButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    gap: 6,
  },
  rejectButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  approveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.mainTabExamRed,
    borderRadius: 8,
    paddingVertical: 12,
    gap: 6,
  },
  approveButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  // Teacher list card styles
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  subscriptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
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
  subscriptionInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
    gap: 6,
  },
  subscriptionDateText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  detailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailButtonText: {
    fontSize: 13,
    color: '#666',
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
});

export default TeacherManagementScreen;
