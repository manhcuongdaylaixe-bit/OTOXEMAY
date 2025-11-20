import React, {useState} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {COLORS} from '@utils/constants';
import Ionicons from 'react-native-vector-icons/Ionicons';

const StudentListScreen = ({navigation}) => {
  const insets = useSafeAreaInsets();
  const [students, setStudents] = useState([
    {
      id: 1,
      name: 'Võ Quốc Hùng',
      email: 'voquochung@gmail.com',
      phone: '0912345678',
      level: 'C',
      status: 'Đã thi đạt',
      avatar: 'https://via.placeholder.com/50',
    },
    {
      id: 2,
      name: 'Nguyễn Thị Hương',
      email: 'nguyenhuong@gmail.com',
      phone: '0987654321',
      level: 'B2',
      status: 'Đã thi đạt',
      avatar: 'https://via.placeholder.com/50',
    },
    {
      id: 3,
      name: 'Trần Minh Khoa',
      email: 'tranminhkhoa@gmail.com',
      phone: '0901234567',
      level: 'B1',
      status: 'Đang học',
      avatar: 'https://via.placeholder.com/50',
    },
    {
      id: 4,
      name: 'Lê Hoàng Phúc',
      email: 'lehoangphuc@gmail.com',
      phone: '0934567890',
      level: 'A2',
      status: 'Đã thi đạt',
      avatar: 'https://via.placeholder.com/50',
    },
    {
      id: 5,
      name: 'Phạm Hồng Vân',
      email: 'phamhongvan@gmail.com',
      phone: '0923456789',
      level: 'A1',
      status: 'Đang học',
      avatar: 'https://via.placeholder.com/50',
    },
    {
      id: 6,
      name: 'Đỗ Thị Thanh Hương',
      email: 'dothanhhương@gmail.com',
      phone: '0945678901',
      level: 'B2',
      status: 'Đã thi đạt',
      avatar: 'https://via.placeholder.com/50',
    },
  ]);

  const renderStudentItem = ({item}) => (
    <TouchableOpacity style={styles.itemContainer}>
      <Image
        source={{uri: item.avatar}}
        style={styles.avatar}
      />
      <View style={styles.itemContent}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemSubtitle}>{item.email}</Text>
        <Text style={styles.itemPhone}>{item.phone}</Text>
        <View style={styles.statusContainer}>
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>{item.level}</Text>
          </View>
          <View style={[styles.statusBadge, item.status === 'Đã thi đạt' ? styles.statusPassed : styles.statusStudying]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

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

      {/* List */}
      <FlatList
        data={students}
        renderItem={renderStudentItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={[styles.listContent, {paddingBottom: insets.bottom + 20}]}
        ListEmptyComponent={renderEmptyList}
        scrollEnabled={true}
        showsVerticalScrollIndicator={true}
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
    alignItems: 'flex-start',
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
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: 8,
  },
  levelBadge: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  levelText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPassed: {
    backgroundColor: '#d4edda',
  },
  statusStudying: {
    backgroundColor: '#fff3cd',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#333',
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

export default StudentListScreen;
