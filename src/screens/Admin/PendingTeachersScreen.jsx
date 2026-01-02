import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  Linking,
  Alert,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {COLORS} from '@utils/constants';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AdminApiService from '../../services/AdminApiService';
import Toast from 'react-native-toast-message';

const PendingTeachersScreen = ({navigation, route}) => {
  const insets = useSafeAreaInsets();
  const { highlightTeacherId } = route.params || {};
  
  const [pendingTeachers, setPendingTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [highlightedId, setHighlightedId] = useState(highlightTeacherId);

  const fetchPendingTeachers = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await AdminApiService.getPendingTeachers();
      setPendingTeachers(response.data || []);
    } catch (error) {
      console.error('Failed to fetch pending teachers:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPendingTeachers();
  }, []);
  
  useEffect(() => {
    if (highlightTeacherId) {
      // Clear highlight after 3 seconds
      const timer = setTimeout(() => {
        setHighlightedId(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [highlightTeacherId]);

  const handleApprove = async (teacherId, teacherName) => {
    Alert.alert(
      'Xác nhận duyệt',
      `Bạn có chắc muốn duyệt tài khoản của ${teacherName || 'giáo viên này'}?`,
      [
        {text: 'Huỷ', style: 'cancel'},
        {
          text: 'Duyệt',
          style: 'default',
          onPress: async () => {
            try {
              setProcessingId(teacherId);
              await AdminApiService.approveTeacher(teacherId);
              setPendingTeachers(prev => prev.filter(t => t._id !== teacherId));
              Toast.show({
                type: 'success',
                text1: 'Duyệt thành công',
                text2: `Đã duyệt tài khoản ${teacherName || 'giáo viên'}`,
              });
            } catch (error) {
              console.error('Failed to approve teacher:', error);
              Toast.show({
                type: 'error',
                text1: 'Duyệt thất bại',
                text2: error.response?.data?.error || 'Có lỗi xảy ra',
              });
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const handleReject = async (teacherId, teacherName) => {
    Alert.alert(
      'Xác nhận từ chối',
      `Bạn có chắc muốn từ chối tài khoản của ${teacherName || 'giáo viên này'}?`,
      [
        {text: 'Huỷ', style: 'cancel'},
        {
          text: 'Từ chối',
          style: 'destructive',
          onPress: async () => {
            try {
              setProcessingId(teacherId);
              await AdminApiService.rejectTeacher(teacherId);
              setPendingTeachers(prev => prev.filter(t => t._id !== teacherId));
              Toast.show({
                type: 'success',
                text1: 'Đã từ chối',
                text2: `Đã từ chối tài khoản ${teacherName || 'giáo viên'}`,
              });
            } catch (error) {
              console.error('Failed to reject teacher:', error);
              Toast.show({
                type: 'error',
                text1: 'Từ chối thất bại',
                text2: error.response?.data?.error || 'Có lỗi xảy ra',
              });
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const handleZalo = (phone) => {
    if (!phone) return;
    const zaloUrl = `https://zalo.me/${phone}`;
    Linking.openURL(zaloUrl).catch(err => {
      console.error('Failed to open Zalo:', err);
      Toast.show({
        type: 'error',
        text1: 'Không thể mở Zalo',
      });
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const renderPendingItem = ({item}) => {
    const isProcessing = processingId === item._id;
    const isHighlighted = highlightedId === item._id;
    
    return (
      <View style={[styles.pendingCard, isHighlighted && styles.highlightedCard]}>
        <View style={styles.pendingHeader}>
          <View style={styles.pendingInfo}>
            <Text style={styles.pendingName}>{item.name || 'Chưa cập nhật'}</Text>
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingBadgeText}>Chờ duyệt</Text>
            </View>
          </View>
        </View>
        
        <TouchableOpacity 
          style={styles.infoRow}
          onPress={() => Linking.openURL(`tel:${item.phone}`)}>
          <Ionicons name="call-outline" size={16} color="#666" />
          <Text style={styles.infoText}>{item.phone}</Text>
        </TouchableOpacity>
        
        {item.yearOfBirth && (
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={16} color="#666" />
            <Text style={styles.infoText}>Năm sinh: {item.yearOfBirth}</Text>
          </View>
        )}
        
        {item.teachingArea && (
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={16} color="#666" />
            <Text style={styles.infoText}>{item.teachingArea}</Text>
          </View>
        )}
        
        {item.createdAt && (
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={16} color="#666" />
            <Text style={styles.infoText}>Đăng ký: {formatDate(item.createdAt)}</Text>
          </View>
        )}
        
        <View style={styles.actionContainer}>
          <TouchableOpacity 
            style={[styles.rejectButton, isProcessing && styles.buttonDisabled]}
            onPress={() => handleReject(item._id, item.name)}
            disabled={isProcessing}>
            {isProcessing ? (
              <ActivityIndicator size="small" color="#dc3545" />
            ) : (
              <>
                <Ionicons name="close-outline" size={20} color="#dc3545" />
                <Text style={styles.rejectButtonText}>Từ chối</Text>
              </>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.approveButton, isProcessing && styles.buttonDisabled]}
            onPress={() => handleApprove(item._id, item.name)}
            disabled={isProcessing}>
            {isProcessing ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="checkmark-outline" size={20} color="#fff" />
                <Text style={styles.approveButtonText}>Chấp nhận</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="checkmark-circle-outline" size={60} color="#28a745" />
      <Text style={styles.emptyText}>Không có hồ sơ chờ duyệt</Text>
    </View>
  );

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
        <Text style={styles.headerTitle}>Hồ sơ chờ duyệt</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countBadgeText}>{pendingTeachers.length}</Text>
        </View>
      </View>
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.mainTabExamRed} />
        </View>
      ) : (
        <FlatList
          data={pendingTeachers}
          renderItem={renderPendingItem}
          keyExtractor={item => item._id}
          contentContainerStyle={[styles.listContent, {paddingBottom: insets.bottom + 20}]}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchPendingTeachers(true)}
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
    paddingVertical: 16,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  countBadge: {
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 28,
    alignItems: 'center',
  },
  countBadgeText: {
    color: COLORS.mainTabExamRed,
    fontSize: 14,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 12,
  },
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
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  highlightedCard: {
    backgroundColor: '#fff8e1',
    borderWidth: 2,
    borderColor: '#ffa726',
    shadowColor: '#ff9800',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  pendingHeader: {
    marginBottom: 12,
  },
  pendingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pendingName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  pendingBadge: {
    backgroundColor: '#fff3cd',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pendingBadgeText: {
    color: '#856404',
    fontSize: 12,
    fontWeight: '600',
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
  actionContainer: {
    flexDirection: 'row',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 12,
  },
  rejectButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#dc3545',
    gap: 6,
  },
  rejectButtonText: {
    color: '#dc3545',
    fontSize: 15,
    fontWeight: 'bold',
  },
  approveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 14,
    borderRadius: 8,
    gap: 6,
  },
  approveButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.7,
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

export default PendingTeachersScreen;
