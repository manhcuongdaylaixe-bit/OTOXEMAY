import {COLORS} from '@utils/constants';
import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  StatusBar,
} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import FeatureDevelopmentModal from '@components/FeatureDevelopmentModal';

// Giả sử bạn có các icon này trong thư mục assets hoặc sử dụng thư viện
// const TurnSignalIcon = require('./assets/turn_signal_icon.png');
// const AlcoholIcon = require('./assets/alcohol_icon.png');
// const RedLightIcon = require('./assets/red_light_icon.png');
// const ParkingIcon = require('./assets/parking_icon.png');
// const TrafficLightIcon = require('./assets/category_traffic_light.png');
// const LaneChangeIcon = require('./assets/category_lane_change.png');
// const ParkingCategoryIcon = require('./assets/category_parking.png');
// const SearchIcon = require('./assets/search_icon.png');

const commonViolations = [
  {
    id: '1',
    icon: 'path_to_turn_signal_icon', // Thay thế bằng icon thực tế
    title: 'Không bật xi-nhan',
    description: 'Không báo rẽ khi chuyển hướng',
    fine: '400.000-600.000đ',
  },
  {
    id: '2',
    icon: 'path_to_alcohol_icon', // Thay thế bằng icon thực tế
    title: 'Nồng độ cồn vượt mức',
    description: 'Có cồn trong hơi thở khi điều khiển',
    fine: '6.000.000đ - thu bằng',
  },
  {
    id: '3',
    icon: 'path_to_red_light_icon', // Thay thế bằng icon thực tế
    title: 'Vượt đèn đỏ',
    description: 'Không chấp hành đèn tín hiệu giao thông',
    fine: '4.000.000-6.000.000đ',
  },
  {
    id: '4',
    icon: 'path_to_parking_icon', // Thay thế bằng icon thực tế
    title: 'Dừng/đỗ sai quy định',
    description: 'Dừng ở nơi cấm hoặc không đúng vạch...',
    fine: '800.000-1.000.000đ',
  },
];

const violationCategories = [
  {
    id: '1',
    icon: 'path_to_category_traffic_light_icon',
    label: 'Hiệu lệnh, chỉ dẫn',
  },
  {
    id: '2',
    icon: 'path_to_category_lane_change_icon',
    label: 'Chuyển hướng, phần đường',
  },
  {id: '3', icon: 'path_to_category_parking_icon', label: 'Dừng xe, đỗ xe'},
  {id: '4', icon: 'path_to_category_parking_icon', label: 'Dừng xe, đỗ xe'},
  {id: '5', icon: 'path_to_category_parking_icon', label: 'Dừng xe, đỗ xe'},
  {id: '6', icon: 'path_to_category_parking_icon', label: 'Dừng xe, đỗ xe'},
  {id: '7', icon: 'path_to_category_parking_icon', label: 'Dừng xe, đỗ xe'},
  {id: '8', icon: 'path_to_category_parking_icon', label: 'Dừng xe, đỗ xe'},
  {id: '9', icon: 'path_to_category_parking_icon', label: 'Dừng xe, đỗ xe'},
  // Thêm các danh mục khác nếu có
];

const TrafficFineScreen = () => {
  const [activeTab, setActiveTab] = useState('XE Ô TÔ');
  const [searchText, setSearchText] = useState('');
  const [showDevelopmentModal, setShowDevelopmentModal] = useState(false);
  const insets = useSafeAreaInsets();

  const renderTabButton = title => (
    <TouchableOpacity
      style={[styles.tabButton, activeTab === title && styles.activeTabButton]}
      onPress={() => setActiveTab(title)}>
      <Text
        style={[
          styles.tabButtonText,
          activeTab === title && styles.activeTabButtonText,
        ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.safeArea]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={{paddingHorizontal: 16}}>
        <Text style={styles.mainTitle}>TRA CỨU MỨC PHẠT GIAO THÔNG</Text>

        <View style={styles.tabContainer}>
          {renderTabButton('XE Ô TÔ')}
          {renderTabButton('XE MÁY')}
          {renderTabButton('CHUNG')}
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm bằng từ khoá"
            placeholderTextColor="#888"
            value={searchText}
            onChangeText={setSearchText}
          />
          <TouchableOpacity 
            style={styles.searchIconContainer}
            onPress={() => setShowDevelopmentModal(true)}>
            <Text style={styles.searchIconText}>🔍</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 70}}>
        <Text style={styles.sectionTitle}>Các lỗi thường gặp</Text>

        {commonViolations.map(item => (
          <View key={item.id} style={styles.violationCard}>
            <View style={styles.violationIconContainer}>
              {/* <Image source={item.icon} style={styles.violationIcon} /> */}
              <Text style={styles.violationIconPlaceholder}>⚠️</Text>
              {/* Placeholder icon */}
            </View>
            <View style={styles.violationDetails}>
              <Text style={styles.violationTitle}>{item.title}</Text>
              <Text style={styles.violationDescription}>
                {item.description}
              </Text>
              <Text style={styles.violationFine}>{item.fine}</Text>
            </View>
            <TouchableOpacity 
              style={styles.detailsButton}
              onPress={() => setShowDevelopmentModal(true)}>
              <Text style={styles.detailsButtonText}>XEM CHI TIẾT</Text>
            </TouchableOpacity>
          </View>
        ))}

        <Text style={styles.sectionTitle}>Nhóm lỗi phân loại</Text>

        <View style={styles.categoryGrid}>
          {violationCategories.map(category => (
            <TouchableOpacity 
              key={category.id} 
              style={styles.categoryItem}
              onPress={() => setShowDevelopmentModal(true)}>
              <View style={styles.categoryIconCircle}>
                <Text style={styles.categoryIconPlaceholder}>🚦</Text>
              </View>
              <Text style={styles.categoryLabel}>{category.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <FeatureDevelopmentModal
        visible={showDevelopmentModal}
        onClose={() => setShowDevelopmentModal(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.lightGray, // Màu nền tổng thể
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  mainTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 10,
    color: '#333',
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    backgroundColor: '#e0e0e0',
    borderRadius: 25,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 25,
  },
  activeTabButton: {
    backgroundColor: COLORS.mainTabExamRed, // Màu đỏ như trong ảnh
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
  },
  activeTabButtonText: {
    color: '#fff',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 25,
    paddingHorizontal: 15,
    marginBottom: 10,
    borderColor: '#FF6B6B',
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    height: 45,
    fontSize: 15,
    color: '#333',
  },
  searchIconContainer: {
    padding: 8,
  },
  searchIconText: {
    fontSize: 20,
    color: '#FF6B6B',
  },
  // searchIcon: {
  //   width: 20,
  //   height: 20,
  //   tintColor: '#FF6B6B', // Màu của icon search
  // },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    marginTop: 10,
  },
  violationCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    borderColor: '#FFD1D1', // Viền nhạt màu đỏ
    borderWidth: 1,
  },
  violationIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFE0E0', // Nền icon nhạt
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  violationIconPlaceholder: {
    // Dùng tạm nếu chưa có ảnh icon
    fontSize: 20,
  },
  // violationIcon: {
  //   width: 24,
  //   height: 24,
  //   tintColor: '#FF6B6B',
  // },
  violationDetails: {
    flex: 1,
  },
  violationTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#D32F2F', // Màu đỏ đậm cho tiêu đề lỗi
  },
  violationDescription: {
    fontSize: 13,
    color: '#555',
    marginVertical: 2,
  },
  violationFine: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  detailsButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    // backgroundColor: '#FFEBEE', // Nền nút "Xem chi tiết" rất nhạt
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  detailsButtonText: {
    color: '#FF6B6B', // Màu chữ nút
    fontSize: 11,
    fontWeight: 'bold',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  categoryItem: {
    width: '30%', // Điều chỉnh để vừa 3 item một hàng
    alignItems: 'center',
    marginBottom: 20,
  },
  categoryIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FF6B6B', // Màu nền icon danh mục
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryIconPlaceholder: {
    // Dùng tạm nếu chưa có ảnh icon
    fontSize: 28,
    color: '#fff',
  },
  // categoryIcon: {
  //   width: 30,
  //   height: 30,
  //   tintColor: '#fff',
  // },
  categoryLabel: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
  },
});

export default TrafficFineScreen;
