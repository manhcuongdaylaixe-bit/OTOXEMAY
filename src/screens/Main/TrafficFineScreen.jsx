import {COLORS} from '@utils/constants';
import React, {useState, useMemo} from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';
import {useQuery} from '@realm/react';
import {ViolationCategory} from '@myrealm/schema';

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

const VEHICLE_TYPES = {
  CAR: 'oto',
  MOTORBIKE: 'xemay',
  COMMON: 'chung'
};

const violationCategoryIcons = {
  'Làn, vạch kẻ đường': Tab1Icon,
  'Biển báo, đèn tín hiệu': Tab2Icon,
  'Tốc độ, khoảng cách': Tab3Icon,
  'Tốc độ và khoảng cách': Tab3Icon, // Thêm mapping cho tên khác
  'Dừng xe, đỗ xe': Tab4Icon,
  'Chuyển hướng, nhường đường': Tab5Icon,
  'Nồng độ cồn, chất kích thích': Tab6Icon,
  'Lỗi khác': Tab7Icon,
};

// Utility function để loại bỏ dấu tiếng Việt
const removeVietnameseTones = (str) => {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
};

const TrafficFineScreen = () => {
  const [activeTab, setActiveTab] = useState(VEHICLE_TYPES.CAR);
  const [searchText, setSearchText] = useState('');
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  // Query dữ liệu từ Realm
  const violationCategories = useQuery(ViolationCategory);

  const filteredCategories = useMemo(() => {
    if (!violationCategories) return [];
    
    return violationCategories.filter(category => {
      // Lọc theo loại xe nếu cần
      if (category.vehicleType && category.vehicleType !== activeTab && activeTab !== VEHICLE_TYPES.COMMON) {
        return false;
      }
      
      // Lọc theo search text
      if (searchText.trim()) {
        const searchLower = removeVietnameseTones(searchText.toLowerCase());
        const categoryNameMatch = removeVietnameseTones(category.name.toLowerCase()).includes(searchLower);
        
        const violationMatch = category.violations.some(violation => {
          const violationNameMatch = removeVietnameseTones(violation.violation.toLowerCase()).includes(searchLower);
          const caseMatch = violation.cases && violation.cases.some(caseItem => 
            removeVietnameseTones(caseItem.description.toLowerCase()).includes(searchLower)
          );
          return violationNameMatch || caseMatch;
        });
        
        return categoryNameMatch || violationMatch;
      }
      
      return true;
    });
  }, [violationCategories, activeTab, searchText]);

  // Tạo dữ liệu các lỗi thường gặp từ database
  const commonViolations = useMemo(() => {
    if (!violationCategories) return [];
    
    const common = [];
    violationCategories.forEach(category => {
      category.violations.forEach(violation => {
        if (violation.cases && violation.cases.length > 0) {
          const firstCase = violation.cases[0];
          if (firstCase.penalties) {
            common.push({
              id: `${category.name}-${violation.violation}`,
              title: violation.violation,
              description: firstCase.description,
              fine: `${firstCase.penalties.fine.min.toLocaleString()}đ - ${firstCase.penalties.fine.max.toLocaleString()}đ`,
              points: firstCase.penalties.points > 0 ? `${firstCase.penalties.points} điểm` : 'Không trừ điểm',
              categoryName: category.name
            });
          }
        }
      });
    });
    
    return common.slice(0, 4); // Lấy 4 lỗi đầu tiên
  }, [violationCategories]);

  // Lọc các lỗi thường gặp theo search text
  const filteredCommonViolations = useMemo(() => {
    if (!searchText.trim()) return commonViolations;
    
    const searchLower = removeVietnameseTones(searchText.toLowerCase());
    return commonViolations.filter(violation => {
      const titleMatch = removeVietnameseTones(violation.title.toLowerCase()).includes(searchLower);
      const descriptionMatch = removeVietnameseTones(violation.description.toLowerCase()).includes(searchLower);
      const categoryMatch = removeVietnameseTones(violation.categoryName.toLowerCase()).includes(searchLower);
      return titleMatch || descriptionMatch || categoryMatch;
    });
  }, [commonViolations, searchText]);

  // Tạo danh sách kết quả tìm kiếm chi tiết
  const searchResults = useMemo(() => {
    if (!searchText.trim()) return [];
    
    const results = [];
    const searchLower = removeVietnameseTones(searchText.toLowerCase());
    
    filteredCategories.forEach(category => {
      category.violations.forEach(violation => {
        if (violation.cases) {
          violation.cases.forEach(caseItem => {
            const violationNameMatch = removeVietnameseTones(violation.violation.toLowerCase()).includes(searchLower);
            const descriptionMatch = removeVietnameseTones(caseItem.description.toLowerCase()).includes(searchLower);
            const categoryMatch = removeVietnameseTones(category.name.toLowerCase()).includes(searchLower);
            
            if (violationNameMatch || descriptionMatch || categoryMatch) {
              results.push({
                id: `${category.name}-${violation.violation}-${caseItem.description}`,
                violation: violation.violation,
                description: caseItem.description,
                categoryName: category.name,
                fine: caseItem.penalties.fine.min === caseItem.penalties.fine.max 
                  ? `${caseItem.penalties.fine.min.toLocaleString()}đ`
                  : `${caseItem.penalties.fine.min.toLocaleString()}đ - ${caseItem.penalties.fine.max.toLocaleString()}đ`,
                points: caseItem.penalties.points > 0 ? `${caseItem.penalties.points} điểm` : 'Không trừ điểm',
                additional: caseItem.penalties.additional || ''
              });
            }
          });
        }
      });
    });
    
    return results;
  }, [filteredCategories, searchText]);

  const handleCategoryPress = (categoryName) => {
    navigation.navigate('TrafficViolationDetailScreen', {
      categoryName: categoryName,
      vehicleType: activeTab
    });
  };

  const renderTabButton = (title, vehicleType) => (
    <Pressable
      style={[styles.tabButton, activeTab === vehicleType && styles.activeTabButton]}
      onPress={() => setActiveTab(vehicleType)}>
      <Text
        style={[
          styles.tabButtonText,
          activeTab === vehicleType && styles.activeTabButtonText,
        ]}>
        {title}
      </Text>
    </Pressable>
  );

  const renderCommonViolationItem = (item, index) => {
    const IconComponent = index === 0 ? Top1Icon : index === 1 ? Top2Icon : index === 2 ? Top3Icon : Top4Icon;
    
    return (
      <View key={item.id} style={styles.violationCard}>
        <View style={styles.violationIconContainer}>
          <View style={styles.iconWrapper}>
            <IconComponent />
          </View>
        </View>
        <View style={styles.violationDetails}>
          <Text style={styles.violationTitle}>{item.title}</Text>
          <Text style={styles.violationDescription}>
            {item.description}
          </Text>
          <View style={styles.fineRow}>
            <Text style={styles.violationFine}>{item.fine}</Text>
            <Text style={styles.violationPoints}>{item.points}</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderCategoryItem = (category, index) => {
    const IconComponent = violationCategoryIcons[category.name] || Tab7Icon;
    
    return (
      <Pressable 
        key={category._id.toString()} 
        style={styles.categoryItem}
        onPress={() => handleCategoryPress(category.name)}>
        <View style={styles.categoryIconCircle}>
          <View style={styles.categoryIconWrapper}>
            <IconComponent fill="#FFFFFF" />
          </View>
        </View>
        <Text style={styles.categoryLabel}>{category.name}</Text>
      </Pressable>
    );
  };

  const renderSearchResultItem = (item, index) => {
    return (
      <View key={item.id} style={styles.searchResultCard}>
        <View style={styles.searchResultHeader}>
          <Text style={styles.searchResultCategory}>{item.categoryName}</Text>
        </View>
        <Text style={styles.searchResultViolation}>{item.violation}</Text>
        <Text style={styles.searchResultDescription}>{item.description}</Text>
        <View style={styles.searchResultFooter}>
          <Text style={styles.searchResultFine}>{item.fine}</Text>
          <Text style={styles.searchResultPoints}>{item.points}</Text>
        </View>
        {item.additional && (
          <Text style={styles.searchResultAdditional}>{item.additional}</Text>
        )}
      </View>
    );
  };

  if (!violationCategories || violationCategories.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#D94A59" />
          <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={{paddingHorizontal: 16}}>
        <Text style={styles.mainTitle}>TRA CỨU MỨC PHẠT GIAO THÔNG</Text>

        <View style={styles.tabContainer}>
          {renderTabButton('XE Ô TÔ', VEHICLE_TYPES.CAR)}
          {renderTabButton('XE MÁY', VEHICLE_TYPES.MOTORBIKE)}
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm bằng từ khoá (vd: tốc độ, đỗ xe, cồn...)"
            placeholderTextColor="#888"
            value={searchText}
            onChangeText={setSearchText}
          />
          <Pressable 
            style={styles.searchIconContainer}
            onPress={() => {
              // Có thể thêm hành động khi nhấn nút search nếu cần
            }}>
            <Ionicons name="search" size={20} color="#D94A59" />
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 70}}>
        
        {/* Hiển thị kết quả tìm kiếm khi có từ khóa */}
        {searchText.trim() ? (
          <>
            {/* Hiển thị số lượng kết quả */}
            <View style={styles.searchResultsHeader}>
              <Text style={styles.searchResultsTitle}>
                Kết quả tìm kiếm "{searchText}" ({searchResults.length} kết quả)
              </Text>
            </View>

            {/* Hiển thị các lỗi thường gặp phù hợp */}
            {filteredCommonViolations.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>Các lỗi thường gặp</Text>
                {filteredCommonViolations.map(renderCommonViolationItem)}
              </>
            )}

            {/* Hiển thị kết quả tìm kiếm chi tiết */}
            {searchResults.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>Tất cả kết quả</Text>
                {searchResults.map(renderSearchResultItem)}
              </>
            )}

            {searchResults.length === 0 && filteredCommonViolations.length === 0 && (
              <View style={styles.emptyContainer}>
                <Ionicons name="search-outline" size={48} color="#ccc" />
                <Text style={styles.emptyText}>Không tìm thấy kết quả phù hợp</Text>
                <Text style={styles.emptySubText}>Hãy thử với từ khóa khác</Text>
              </View>
            )}
          </>
        ) : (
          /* Hiển thị theo tab được chọn khi không có từ khóa */
          <>
            {activeTab === VEHICLE_TYPES.CAR ? (
              // Tab XE Ô TÔ: Hiển thị như cũ
              <>
                {commonViolations.length > 0 && (
                  <>
                    <Text style={styles.sectionTitle}>Các lỗi thường gặp</Text>
                    {commonViolations.map(renderCommonViolationItem)}
                  </>
                )}

                <Text style={styles.sectionTitle}>Nhóm lỗi phân loại</Text>

                <View style={styles.categoryGrid}>
                  {filteredCategories.map(renderCategoryItem)}
                </View>

                {filteredCategories.length === 0 && (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>Không tìm thấy dữ liệu phù hợp</Text>
                  </View>
                )}
              </>
            ) : (
              // Tab XE MÁY: Hiển thị như detail
              <>
                {filteredCategories.map(category => (
                  <View key={category._id.toString()}>
                    {category.violations.map(violation => (
                      <View key={violation.violation} style={styles.detailViolationCard}>
                        <Text style={styles.detailViolationTitle}>{violation.violation}</Text>
                        
                        {violation.cases && violation.cases.map((violationCase, index) => (
                          <View key={index} style={[
                            styles.detailSectionContainer,
                            index < violation.cases.length - 1 && { marginBottom: 12 }
                          ]}>
                            <View style={styles.detailSectionRow}>
                              <View style={{maxWidth: violationCase.penalties.points > 0 ? '70%' : '100%'}}>
                                <Text style={styles.detailSectionLabel}>{violationCase.description}</Text>
                              </View>
                              {violationCase.penalties.points > 0 && (
                                <View style={{maxWidth: '30%'}}>
                                  <Text style={styles.detailPointsLabel}>Trừ điểm GPLX</Text>
                                </View>
                              )}
                            </View>
                            <View style={styles.detailPenaltyRow}>
                              <View style={{maxWidth: violationCase.penalties.points > 0 ? '70%' : '100%'}}>
                                <Text style={styles.detailViolationFine}>
                                  {violationCase.penalties.fine.min === violationCase.penalties.fine.max 
                                    ? `${violationCase.penalties.fine.min.toLocaleString()}đ`
                                    : `${violationCase.penalties.fine.min.toLocaleString()}đ - ${violationCase.penalties.fine.max.toLocaleString()}đ`
                                  }
                                </Text>
                              </View>
                              {violationCase.penalties.points > 0 && (
                                <View style={{maxWidth: '30%'}}>
                                  <Text style={styles.detailPointsValue}>
                                    {violationCase.penalties.points > 0 
                                      ? `${violationCase.penalties.points} điểm`
                                      : 'Không trừ điểm'
                                    }
                                    {violationCase.penalties.additional && `, ${violationCase.penalties.additional}`}
                                  </Text>
                                </View>
                              )}
                            </View>
                          </View>
                        ))}
                      </View>
                    ))}
                  </View>
                ))}

                {filteredCategories.length === 0 && (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>Không có dữ liệu vi phạm cho xe máy</Text>
                  </View>
                )}
              </>
            )}
          </>
        )}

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
    backgroundColor: COLORS.lightGray,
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
  fineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  violationPoints: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#D94A59',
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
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
    color: '#666',
    textAlign: 'center',
  },
  sectionContainer: {
    marginBottom: 8,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionLabel: {
    fontSize: 12,
    color: '#666',
  },
  pointsLabel: {
    fontSize: 12,
    color: '#666',
    // marginBottom: 4,
  },
  penaltyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  pointsValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D94A59',
    textAlign: 'right',
    minWidth: 100,
  },
  detailViolationCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 10,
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
  detailViolationTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 8,
  },
  detailSectionContainer: {
    marginBottom: 8,
  },
  detailSectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailSectionLabel: {
    fontSize: 12,
    color: '#666',
  },
  detailPointsLabel: {
    fontSize: 12,
    color: '#666',
    // marginBottom: 4,
  },
  detailPenaltyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  detailPointsValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D94A59',
    textAlign: 'right',
    minWidth: 100,
  },
  detailViolationFine: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D94A59',
    flex: 1,
    marginRight: 16,
  },
  searchResultsHeader: {
    paddingHorizontal: 5,
    marginBottom: 15,
  },
  searchResultsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  searchResultCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 12,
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
    borderLeftWidth: 4,
    borderLeftColor: '#D94A59',
  },
  searchResultHeader: {
    marginBottom: 6,
  },
  searchResultCategory: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D94A59',
    backgroundColor: '#FFF0F1',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  searchResultViolation: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  searchResultDescription: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
    lineHeight: 18,
  },
  searchResultFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  searchResultFine: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D94A59',
    flex: 1,
  },
  searchResultPoints: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D94A59',
    backgroundColor: '#FFF0F1',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  searchResultAdditional: {
    fontSize: 12,
    color: '#888',
    fontStyle: 'italic',
    marginTop: 4,
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
  },
});

export default TrafficFineScreen;
