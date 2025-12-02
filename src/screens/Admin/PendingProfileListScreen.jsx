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
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useFocusEffect} from '@react-navigation/native';
import {COLORS} from '@utils/constants';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AdminApiService from '../../services/AdminApiService';

const PendingProfileListScreen = ({navigation}) => {
  const insets = useSafeAreaInsets();
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPendingTeachers = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      const response = await AdminApiService.getPendingTeachers();
      setProfiles(response.data || []);
    } catch (error) {
      console.error('Fetch pending teachers error:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách hồ sơ chờ duyệt');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchPendingTeachers();
    }, [fetchPendingTeachers]),
  );

  const onRefresh = () => {
    fetchPendingTeachers(true);
  };

  const handleApprove = async (userId) => {
    try {
      await AdminApiService.approveTeacher(userId);
      Alert.alert('Thành công', 'Đã duyệt hồ sơ');
      fetchPendingTeachers();
    } catch (error) {
      console.error('Approve teacher error:', error);
      Alert.alert('Lỗi', 'Không thể thực hiện thao tác');
    }
  };

  const handleReject = async (userId, reason = '') => {
    try {
      await AdminApiService.rejectTeacher(userId, reason);
      Alert.alert('Thành công', 'Đã từ chối hồ sơ');
      fetchPendingTeachers();
    } catch (error) {
      console.error('Reject teacher error:', error);
      Alert.alert('Lỗi', 'Không thể thực hiện thao tác');
    }
  };

  const confirmApprove = (item) => {
    const userId = item.id || item._id;
    const name = item.name || item.fullName;
    Alert.alert(
      'Xác nhận duyệt',
      `Bạn có chắc chắn muốn duyệt hồ sơ của ${name}?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Duyệt',
          onPress: () => handleApprove(userId),
        },
      ],
    );
  };

  const confirmReject = (item) => {
    const userId = item.id || item._id;
    const name = item.name || item.fullName;
    Alert.alert(
      'Xác nhận từ chối',
      `Bạn có chắc chắn muốn từ chối hồ sơ của ${name}?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Từ chối',
          style: 'destructive',
          onPress: () => handleReject(userId),
        },
      ],
    );
  };

  const renderProfileItem = ({item}) => (
    <View style={styles.itemContainer}>
      <Image
        source={{uri: item.avatar || 'https://via.placeholder.com/50'}}
        style={styles.avatar}
      />
      <View style={styles.itemContent}>
        <Text style={styles.itemName}>{item.name || item.fullName}</Text>
        <Text style={styles.itemSubtitle}>{item.email}</Text>
        <Text style={styles.itemPhone}>{item.phone}</Text>
        <View style={styles.detailsContainer}>
          <Text style={styles.typeText}>{item.type || 'Giáo viên'}</Text>
          <Text style={styles.dateText}>
            Ngày nộp: {item.submitDate || item.createdAt?.split('T')[0]}
          </Text>
        </View>
      </View>
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.approveBtn]}
          onPress={() => confirmApprove(item)}>
          <Ionicons name="checkmark" size={18} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.rejectBtn]}
          onPress={() => confirmReject(item)}>
          <Ionicons name="close" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="document-outline" size={60} color="#ccc" />
      <Text style={styles.emptyText}>Chưa có hồ sơ chờ duyệt</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.mainTabExamRed} translucent={false} />
        <View style={[styles.header, {paddingTop: insets.top}]}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Ionicons name="chevron-back-outline" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Hồ sơ chờ duyệt</Text>
          <View style={{width: 24}} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.mainTabExamRed} />
        </View>
      </View>
    );
  }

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
        <Text style={styles.headerTitle}>Hồ sơ chờ duyệt</Text>
        <View style={{width: 24}} />
      </View>

      {/* List */}
      <FlatList
        data={profiles}
        renderItem={renderProfileItem}
        keyExtractor={item => (item.id || item._id).toString()}
        contentContainerStyle={[styles.listContent, {paddingBottom: insets.bottom + 20}]}
        ListEmptyComponent={renderEmptyList}
        scrollEnabled={true}
        showsVerticalScrollIndicator={true}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.mainTabExamRed]}
            tintColor={COLORS.mainTabExamRed}
          />
        }
      />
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
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 12,
    backgroundColor: '#f0f0f0',
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  itemSubtitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  itemPhone: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  detailsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.mainTabExamRed,
    backgroundColor: '#ffe0e0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  dateText: {
    fontSize: 11,
    color: '#999',
  },
  actionButton: {
    padding: 8,
  },
  actionButtons: {
    flexDirection: 'column',
    gap: 8,
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  approveBtn: {
    backgroundColor: '#4CAF50',
  },
  rejectBtn: {
    backgroundColor: '#F44336',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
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

export default PendingProfileListScreen;
