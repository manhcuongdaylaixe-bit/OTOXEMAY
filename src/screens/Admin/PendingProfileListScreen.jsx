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

const PendingProfileListScreen = ({navigation}) => {
  const insets = useSafeAreaInsets();
  const [profiles, setProfiles] = useState([
    {
      id: 1,
      name: 'Ngô Văn Nam',
      email: 'ngovannam@gmail.com',
      phone: '0912345678',
      submitDate: '19/11/2025',
      type: 'Giáo viên',
      avatar: 'https://via.placeholder.com/50',
    },
    {
      id: 2,
      name: 'Bùi Thị Hà',
      email: 'buithiha@gmail.com',
      phone: '0987654321',
      submitDate: '18/11/2025',
      type: 'Giáo viên',
      avatar: 'https://via.placeholder.com/50',
    },
    {
      id: 3,
      name: 'Lý Quốc Anh',
      email: 'lyquocanh@gmail.com',
      phone: '0901234567',
      submitDate: '17/11/2025',
      type: 'Giáo viên',
      avatar: 'https://via.placeholder.com/50',
    },
    {
      id: 4,
      name: 'Trương Gia Hân',
      email: 'truonggiahan@gmail.com',
      phone: '0934567890',
      submitDate: '16/11/2025',
      type: 'Giáo viên',
      avatar: 'https://via.placeholder.com/50',
    },
  ]);

  const renderProfileItem = ({item}) => (
    <TouchableOpacity style={styles.itemContainer}>
      <Image
        source={{uri: item.avatar}}
        style={styles.avatar}
      />
      <View style={styles.itemContent}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemSubtitle}>{item.email}</Text>
        <Text style={styles.itemPhone}>{item.phone}</Text>
        <View style={styles.detailsContainer}>
          <Text style={styles.typeText}>{item.type}</Text>
          <Text style={styles.dateText}>Ngày nộp: {item.submitDate}</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.actionButton}>
        <Ionicons name="chevron-forward-outline" size={20} color={COLORS.mainTabExamRed} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="document-outline" size={60} color="#ccc" />
      <Text style={styles.emptyText}>Chưa có hồ sơ chờ duyệt</Text>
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
        <Text style={styles.headerTitle}>Hồ sơ chờ duyệt</Text>
        <View style={{width: 24}} />
      </View>

      {/* List */}
      <FlatList
        data={profiles}
        renderItem={renderProfileItem}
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
