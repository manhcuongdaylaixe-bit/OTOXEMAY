import {COLORS} from '@utils/constants';
import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';

// Import SVG files
import Top1Icon from '@assets/search/top1.svg';
import Top2Icon from '@assets/search/top2.svg';
import Top3Icon from '@assets/search/top3.svg';
import Top4Icon from '@assets/search/top4.svg';
import Tab1Icon from '@assets/search/tab1.svg';
import Tab2Icon from '@assets/search/tab2.svg';
import Tab3Icon from '@assets/search/tab3.svg';
import Tab4Icon from '@assets/search/tab4.svg';
import Tab5Icon from '@assets/search/tab5.svg';
import Tab6Icon from '@assets/search/tab6.svg';
import Tab7Icon from '@assets/search/tab7.svg';

const commonViolations = [
  {
    id: '1',
    icon: Top1Icon,
    title: 'Không bật xi-nhan',
    description: 'Không báo rẽ khi chuyển hướng',
    fine: '400.000-600.000đ',
  },
  {
    id: '2',
    icon: Top2Icon,
    title: 'Nồng độ cồn vượt mức',
    description: 'Có cồn trong hơi thở khi điều khiển',
    fine: '6.000.000đ - thu bằng',
  },
  {
    id: '3',
    icon: Top3Icon,
    title: 'Vượt đèn đỏ',
    description: 'Không chấp hành đèn tín hiệu giao thông',
    fine: '4.000.000-6.000.000đ',
  },
  {
    id: '4',
    icon: Top4Icon,
    title: 'Dừng/đỗ sai quy định',
    description: 'Dừng ở nơi cấm hoặc không đúng vạch...',
    fine: '800.000-1.000.000đ',
  },
];

const violationCategories = [
  {
    id: '1',
    icon: Tab1Icon,
    label: 'Làn, Vạch kẻ đường',
  },
  {
    id: '2',
    icon: Tab2Icon,
    label: 'Biển báo, đèn tín hiệu',
  },
  {
    id: '3', 
    icon: Tab3Icon, 
    label: 'Tốc độ, khoảng cách'
  },
  {
    id: '4', 
    icon: Tab4Icon, 
    label: 'Dừng xe, đỗ xe'
  },
  {
    id: '5', 
    icon: Tab5Icon, 
    label: 'Chuyển hướng, nhường đường'
  },
  {
    id: '6', 
    icon: Tab6Icon, 
    label: 'Nồng độ cồn, chất kích thích'
  },
  {
    id: '7', 
    icon: Tab7Icon, 
    label: 'Lỗi khác'
  },
];

const TrafficFineScreen = () => {
  const [activeTab, setActiveTab] = useState('XE Ô TÔ');
  const [searchText, setSearchText] = useState('');
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const handleCategoryPress = (categoryId) => {
    navigation.navigate('TrafficViolationDetailScreen', {
      categoryId: categoryId
    });
  };

  const renderTabButton = title => (
    <Pressable
      style={[styles.tabButton, activeTab === title && styles.activeTabButton]}
      onPress={() => setActiveTab(title)}>
      <Text
        style={[
          styles.tabButtonText,
          activeTab === title && styles.activeTabButtonText,
        ]}>
        {title}
      </Text>
    </Pressable>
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
          <Pressable 
            style={styles.searchIconContainer}>
            <Ionicons name={"search"} size={20} color="#D94A59" />
          </Pressable>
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
              <View style={styles.iconWrapper}>
                <item.icon/>
              </View>
            </View>
            <View style={styles.violationDetails}>
              <Text style={styles.violationTitle}>{item.title}</Text>
              <Text style={styles.violationDescription}>
                {item.description}
              </Text>
              <Text style={styles.violationFine}>{item.fine}</Text>
            </View>
          </View>
        ))}

        <Text style={styles.sectionTitle}>Nhóm lỗi phân loại</Text>

        <View style={styles.categoryGrid}>
          {violationCategories.map(category => (
            <Pressable 
              key={category.id} 
              style={styles.categoryItem}
              onPress={() => handleCategoryPress(category.id)}>
              <View style={styles.categoryIconCircle}>
                <View style={styles.categoryIconWrapper}>
                  <category.icon fill="#FFFFFF" />
                </View>
              </View>
              <Text style={styles.categoryLabel}>{category.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.disclaimerContainer}>
          <Text style={styles.disclaimerText}>
            Lưu ý: Dữ liệu trên mang tính chất tham khảo, không đảm bảo chính xác hoàn toàn, bạn 
            đọc có thể kiểm tra kỹ hơn tại website chính thức của Cục cảnh sát giao thông: csgt.vn
          </Text>
        </View>
      </ScrollView>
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
    backgroundColor: '#D94A59',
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
    borderColor: '#D94A59',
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
    color: '#D94A59',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D94A59',
    marginBottom: 15,
    marginTop: 10,
  },
  violationCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  violationIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  iconWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    // width: 30,
    // height: 30,
  },
  violationDetails: {
    flex: 1,
  },
  violationTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: 'black',
  },
  violationDescription: {
    fontSize: 13,
    color: '#979797',
    marginVertical: 2,
  },
  violationFine: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D94A59',
  },
  detailsButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#D94A59',
  },
  detailsButtonText: {
    color: '#D94A59',
    fontSize: 11,
    fontWeight: 'bold',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  categoryItem: {
    width: '30%',
    alignItems: 'center',
    marginBottom: 20,
  },
  categoryIconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#D94A59',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  categoryIconWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 35,
    height: 35,
  },
  categoryLabel: {
    fontSize: 11,
    color: 'black',
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 14,
  },
  disclaimerContainer: {
    padding: 10,
    marginHorizontal: 5,
    marginBottom: 20,
  },
  disclaimerText: {
    fontSize: 12,
    color: '#D94A59',
    textAlign: 'center',
    lineHeight: 16,
    fontStyle: 'italic',
  },
});

export default TrafficFineScreen;
