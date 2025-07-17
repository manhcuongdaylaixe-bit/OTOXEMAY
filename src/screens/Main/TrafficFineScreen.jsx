import {COLORS} from '@utils/constants';
import React, {useState, useMemo, useCallback, useEffect} from 'react';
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
  COMMON: 'chung',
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

// Utility function để loại bỏ dấu tiếng Việt - được cải thiện
const removeVietnameseTones = str => {
  if (!str) return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
};

// Hook tùy chỉnh cho debounce search
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const TrafficFineScreen = () => {
  const [activeTab, setActiveTab] = useState(VEHICLE_TYPES.CAR);
  const [searchText, setSearchText] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  // Debounce search text để tối ưu performance
  const debouncedSearchText = useDebounce(searchText, 300);

  // Query dữ liệu từ Realm với filtered query
  const violationCategories = useQuery(ViolationCategory);

  // Tối ưu filtered categories với useCallback
  const filteredCategories = useMemo(() => {
    if (!violationCategories) return [];

    const filtered = violationCategories.filter(category => {
      // Lọc theo loại xe
      if (
        category.vehicleType &&
        category.vehicleType !== activeTab &&
        activeTab !== VEHICLE_TYPES.COMMON
      ) {
        return false;
      }

      // Nếu không có search text, return tất cả
      if (!debouncedSearchText.trim()) {
        return true;
      }

      const searchNormalized = removeVietnameseTones(debouncedSearchText);

      // Tìm kiếm trong tên category
      if (removeVietnameseTones(category.name).includes(searchNormalized)) {
        return true;
      }

      // Tìm kiếm trong violations và cases
      return category.violations.some(violation => {
        // Tìm trong tên violation
        if (
          removeVietnameseTones(violation.violation).includes(searchNormalized)
        ) {
          return true;
        }

        // Tìm trong cases
        if (violation.cases) {
          return violation.cases.some(caseItem =>
            removeVietnameseTones(caseItem.description).includes(
              searchNormalized,
            ),
          );
        }

        return false;
      });
    });

    return filtered;
  }, [violationCategories, activeTab, debouncedSearchText]);

  // Cải thiện common violations với caching
  const commonViolations = useMemo(() => {
    if (!violationCategories) return [];

    const common = [];

    // Define specific categories in priority order
    const targetCategories = [
      {
        keywords: ['chuyển hướng', 'nhường đường', 'chuyển làn', 'vượt xe'],
        priority: 4,
      },
      {
        keywords: ['nồng độ cồn', 'có cồn', 'rượu bia', 'uống rượu'],
        priority: 3,
      },
      {
        keywords: ['tốc độ', 'quá tốc độ', 'vượt tốc độ'],
        priority: 2,
      },
      {
        keywords: ['dừng xe', 'đỗ xe', 'dừng đỗ', 'đậu xe'],
        priority: 1,
      },
    ];

    // Collect violations for each target category
    const categoryViolations = targetCategories.map(targetCategory => {
      const violations = [];

      violationCategories.forEach(category => {
        category.violations.forEach(violation => {
          if (violation.cases && violation.cases.length > 0) {
            // Check if this violation matches the target category
            const isTargetViolation = targetCategory.keywords.some(
              keyword =>
                removeVietnameseTones(violation.violation).includes(
                  removeVietnameseTones(keyword),
                ) ||
                removeVietnameseTones(category.name).includes(
                  removeVietnameseTones(keyword),
                ),
            );

            if (isTargetViolation) {
              // Find the case with highest fine AND heaviest point deduction
              let bestCase = null;
              let maxScore = -1;

              violation.cases.forEach(caseItem => {
                if (caseItem.penalties) {
                  // Calculate score: fine amount + (points * weight)
                  const fineMax = caseItem.penalties.fine.max || 0;
                  const points = caseItem.penalties.points || 0;
                  const score = fineMax + points * 1000000; // Weight points heavily

                  if (score > maxScore) {
                    maxScore = score;
                    bestCase = caseItem;
                  }
                }
              });

              if (bestCase && bestCase.penalties) {
                let fineText = '';

                if (
                  bestCase.penalties.fine.min === 0 &&
                  bestCase.penalties.fine.max === 0
                ) {
                  if (bestCase.penalties.additional) {
                    fineText = bestCase.penalties.additional;
                  } else {
                    fineText = 'Không có mức phạt tiền';
                  }
                } else {
                  fineText =
                    bestCase.penalties.fine.min === bestCase.penalties.fine.max
                      ? `${bestCase.penalties.fine.min.toLocaleString()}đ`
                      : `${bestCase.penalties.fine.min.toLocaleString()}đ - ${bestCase.penalties.fine.max.toLocaleString()}đ`;
                }

                // Add additional penalty info for alcohol violations
                if (targetCategory.priority === 3) {
                  // Nồng độ cồn
                  if (
                    bestCase.penalties.additional &&
                    (bestCase.penalties.additional.includes('thu') ||
                      bestCase.penalties.additional.includes('tạm giữ'))
                  ) {
                    fineText += ' - thu bằng';
                  }
                }

                violations.push({
                  id: `${category._id}-${violation.violation}`,
                  title: violation.violation,
                  description: bestCase.description,
                  fine: fineText,
                  points:
                    bestCase.penalties.points > 0
                      ? `${bestCase.penalties.points} điểm`
                      : bestCase.penalties.additional || 'Không trừ điểm',
                  categoryName: category.name,
                  maxFine: bestCase.penalties.fine.max || 0,
                  maxPoints: bestCase.penalties.points || 0,
                  additional: bestCase.penalties.additional || '',
                  priority: targetCategory.priority,
                  score: maxScore,
                });
              }
            }
          }
        });
      });

      // Sort by score (fine + points) and return the best one
      return violations.sort((a, b) => b.score - a.score)[0];
    });

    // Filter out undefined results and sort by priority
    return categoryViolations
      .filter(item => item !== undefined)
      .sort((a, b) => b.priority - a.priority);
  }, [violationCategories]);

  // Cải thiện filtered common violations
  const filteredCommonViolations = useMemo(() => {
    if (!debouncedSearchText.trim()) return commonViolations;

    const searchNormalized = removeVietnameseTones(debouncedSearchText);

    return commonViolations.filter(violation => {
      return (
        removeVietnameseTones(violation.title).includes(searchNormalized) ||
        removeVietnameseTones(violation.description).includes(
          searchNormalized,
        ) ||
        removeVietnameseTones(violation.categoryName).includes(searchNormalized)
      );
    });
  }, [commonViolations, debouncedSearchText]);

  // Hàm tính điểm liên quan
  const calculateRelevanceScore = useCallback(
    (violation, description, category, searchTerm) => {
      let score = 0;
      const violationNorm = removeVietnameseTones(violation);
      const descriptionNorm = removeVietnameseTones(description);
      const categoryNorm = removeVietnameseTones(category);

      // Điểm cao hơn nếu match exact
      if (violationNorm === searchTerm) score += 100;
      else if (violationNorm.includes(searchTerm)) score += 50;

      if (descriptionNorm.includes(searchTerm)) score += 30;
      if (categoryNorm.includes(searchTerm)) score += 20;

      // Điểm cao hơn nếu match ở đầu string
      if (violationNorm.startsWith(searchTerm)) score += 25;
      if (descriptionNorm.startsWith(searchTerm)) score += 15;

      return score;
    },
    [],
  );

  // Tối ưu search results với pagination
  const searchResults = useMemo(() => {
    if (!debouncedSearchText.trim()) return [];

    const results = [];
    const searchNormalized = removeVietnameseTones(debouncedSearchText);
    const maxResults = 50; // Giới hạn kết quả để tối ưu performance

    for (const category of filteredCategories) {
      if (results.length >= maxResults) break;

      for (const violation of category.violations) {
        if (results.length >= maxResults) break;

        if (violation.cases) {
          for (const caseItem of violation.cases) {
            if (results.length >= maxResults) break;

            const violationMatch = removeVietnameseTones(
              violation.violation,
            ).includes(searchNormalized);
            const descriptionMatch = removeVietnameseTones(
              caseItem.description,
            ).includes(searchNormalized);
            const categoryMatch = removeVietnameseTones(category.name).includes(
              searchNormalized,
            );

            if (violationMatch || descriptionMatch || categoryMatch) {
              const fineText =
                caseItem.penalties.fine.min === 0 &&
                caseItem.penalties.fine.max === 0
                  ? caseItem.penalties.additional || 'Không có mức phạt tiền'
                  : caseItem.penalties.fine.min === caseItem.penalties.fine.max
                  ? `${caseItem.penalties.fine.min.toLocaleString()}đ`
                  : `${caseItem.penalties.fine.min.toLocaleString()}đ - ${caseItem.penalties.fine.max.toLocaleString()}đ`;

              const pointsText =
                caseItem.penalties.points > 0
                  ? `${caseItem.penalties.points} điểm`
                  : caseItem.penalties.additional || 'Không trừ điểm';

              results.push({
                id: `${category._id}-${violation.violation}-${caseItem.description}`,
                violation: violation.violation,
                description: caseItem.description,
                fine: fineText,
                points: pointsText,
                categoryName: category.name,
                additional: caseItem.penalties.additional || '',
                relevanceScore: calculateRelevanceScore(
                  violation.violation,
                  caseItem.description,
                  category.name,
                  searchNormalized,
                ),
              });

              results.push({
                id: `${category._id}-${violation.violation}-${caseItem.description}`,
                violation: violation.violation,
                description: caseItem.description,
                categoryName: category.name,
                fine: fineText,
                points:
                  caseItem.penalties.points > 0
                    ? `${caseItem.penalties.points} điểm`
                    : 'Không trừ điểm',
                additional: caseItem.penalties.additional || '',
                relevanceScore: calculateRelevanceScore(
                  violation.violation,
                  caseItem.description,
                  category.name,
                  searchNormalized,
                ),
              });
            }
          }
        }
      }
    }

    // Sắp xếp theo độ liên quan
    return results.sort(
      (a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0),
    );
  }, [filteredCategories, debouncedSearchText, calculateRelevanceScore]);

  // Handle search với loading state
  const handleSearchChange = useCallback(text => {
    setSearchText(text);
    if (text.trim()) {
      setIsSearching(true);
      // Loading state sẽ tự động clear khi debounced value update
      setTimeout(() => setIsSearching(false), 350);
    } else {
      setIsSearching(false);
    }
  }, []);

  // Clear search
  const clearSearch = useCallback(() => {
    setSearchText('');
    setIsSearching(false);
  }, []);

  const handleCategoryPress = categoryName => {
    navigation.navigate('TrafficViolationDetailScreen', {
      categoryName: categoryName,
      vehicleType: activeTab,
    });
  };

  const renderTabButton = (title, vehicleType) => (
    <Pressable
      style={[
        styles.tabButton,
        activeTab === vehicleType && styles.activeTabButton,
      ]}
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
    const IconComponent =
      index === 0
        ? Top1Icon
        : index === 1
        ? Top2Icon
        : index === 2
        ? Top3Icon
        : Top4Icon;

    return (
      <View key={item.id} style={styles.violationCard}>
        <View style={styles.violationIconContainer}>
          <View style={styles.iconWrapper}>
            <IconComponent />
          </View>
        </View>
        <View style={styles.violationDetails}>
          <Text style={styles.violationTitle}>{item.title}</Text>
          <Text style={styles.violationDescription}>{item.description}</Text>
          
          {/* Header row với layout như detail screen */}
          <View style={styles.sectionRow}>
            <View style={{flex: 0.7, paddingRight: 8}}>
              <Text style={styles.sectionLabel}>Mức phạt</Text>
            </View>
            <View style={{flex: 0.3}}>
              <Text style={[styles.pointsLabel, {textAlign: 'right'}]}>Trừ điểm GPLX</Text>
            </View>
          </View>
          
          {/* Content row với layout như detail screen */}
          <View style={styles.penaltyRow}>
            <View style={{flex: 0.7, paddingRight: 8}}>
              <Text style={styles.violationFine}>{item.fine}</Text>
            </View>
            <View style={{flex: 0.3}}>
              <Text style={[styles.pointsValue, {textAlign: 'right'}]}>{item.points}</Text>
            </View>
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

  // Cải thiện search container với clear button
  const renderSearchContainer = () => (
    <View style={styles.searchContainer}>
      <TextInput
        style={styles.searchInput}
        placeholder="Tìm bằng từ khoá (vd: tốc độ, đỗ xe, cồn...)"
        placeholderTextColor="#888"
        value={searchText}
        onChangeText={handleSearchChange}
        returnKeyType="search"
        keyboardType="default"
      />

      {isSearching ? (
        <View style={styles.searchIconContainer}>
          <ActivityIndicator size="small" color="#D94A59" />
        </View>
      ) : searchText.trim() ? (
        <Pressable style={styles.searchIconContainer} onPress={clearSearch}>
          <Ionicons name="close-circle" size={20} color="#D94A59" />
        </Pressable>
      ) : (
        <Pressable style={styles.searchIconContainer}>
          <Ionicons name="search" size={20} color="#D94A59" />
        </Pressable>
      )}
    </View>
  );

  // Highlight search terms trong text
  const highlightSearchTerm = useCallback((text, searchTerm) => {
    if (!searchTerm.trim()) return text;

    const normalizedText = removeVietnameseTones(text);
    const normalizedSearch = removeVietnameseTones(searchTerm);
    const index = normalizedText.indexOf(normalizedSearch);

    if (index === -1) return text;

    const beforeMatch = text.substring(0, index);
    const match = text.substring(index, index + searchTerm.length);
    const afterMatch = text.substring(index + searchTerm.length);

    return (
      <Text>
        {beforeMatch}
        <Text style={styles.highlightedText}>{match}</Text>
        {afterMatch}
      </Text>
    );
  }, []);

  // Cải thiện render search result item với highlight
  const renderSearchResultItem = (item, index) => {
    return (
      <View key={item.id} style={styles.searchResultCard}>
        <View style={styles.searchResultHeader}>
          <Text style={styles.searchResultCategory}>
            {highlightSearchTerm(item.categoryName, debouncedSearchText)}
          </Text>
        </View>
        <Text style={styles.searchResultViolation}>
          {highlightSearchTerm(item.violation, debouncedSearchText)}
        </Text>
        <Text style={styles.searchResultDescription}>
          {highlightSearchTerm(item.description, debouncedSearchText)}
        </Text>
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

        {renderSearchContainer()}
      </View>

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 70}}
        keyboardShouldPersistTaps="handled">
        {/* Hiển thị kết quả tìm kiếm khi có từ khóa */}
        {debouncedSearchText.trim() ? (
          <>
            {/* Hiển thị số lượng kết quả với loading state */}
            <View style={styles.searchResultsHeader}>
              <Text style={styles.searchResultsTitle}>
                {isSearching ? (
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <ActivityIndicator
                      size="small"
                      color="#D94A59"
                      style={{marginRight: 8}}
                    />
                    <Text>Đang tìm kiếm...</Text>
                  </View>
                ) : (
                  `Kết quả tìm kiếm "${debouncedSearchText}" (${
                    searchResults.length
                  }${searchResults.length >= 50 ? '+' : ''} kết quả)`
                )}
              </Text>
            </View>

            {!isSearching && (
              <>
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
                    <Text style={styles.sectionTitle}>
                      Tất cả kết quả{' '}
                      {searchResults.length >= 50 &&
                        '(hiển thị 50 kết quả đầu tiên)'}
                    </Text>
                    {searchResults.map(renderSearchResultItem)}
                  </>
                )}

                {searchResults.length === 0 &&
                  filteredCommonViolations.length === 0 && (
                    <View style={styles.emptyContainer}>
                      <Ionicons name="search-outline" size={48} color="#ccc" />
                      <Text style={styles.emptyText}>
                        Không tìm thấy kết quả phù hợp
                      </Text>
                      <Text style={styles.emptySubText}>
                        Hãy thử với từ khóa khác
                      </Text>
                    </View>
                  )}
              </>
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
                    <Text style={styles.emptyText}>
                      Không tìm thấy dữ liệu phù hợp
                    </Text>
                  </View>
                )}
              </>
            ) : (
              // Tab XE MÁY: Hiển thị như detail
              <>
                {filteredCategories.map(category => (
                  <View key={category._id.toString()}>
                    {category.violations.map(violation => (
                      <View
                        key={violation.violation}
                        style={styles.detailViolationCard}>
                        <Text style={styles.detailViolationTitle}>
                          {violation.violation}
                        </Text>

                        {violation.cases &&
                          violation.cases.map((violationCase, index) => (
                            <View
                              key={index}
                              style={[
                                styles.detailSectionContainer,
                                index < violation.cases.length - 1 && {
                                  marginBottom: 12,
                                },
                              ]}>
                              <View style={styles.detailSectionRow}>
                                <View
                                  style={{
                                    maxWidth:
                                      violationCase.penalties.points > 0 ||
                                      violationCase.penalties.additional
                                        ? '70%'
                                        : '100%',
                                  }}>
                                  <Text style={styles.detailSectionLabel}>
                                    {violationCase.description}
                                  </Text>
                                </View>
                                {(violationCase.penalties.points > 0 ||
                                  violationCase.penalties.additional) && (
                                  <View style={{maxWidth: '30%'}}>
                                    <Text style={styles.detailPointsLabel}>
                                      Trừ điểm GPLX
                                    </Text>
                                  </View>
                                )}
                              </View>
                              <View style={styles.detailPenaltyRow}>
                                <View
                                  style={{
                                    maxWidth:
                                      violationCase.penalties.points > 0 ||
                                      violationCase.penalties.additional
                                        ? '70%'
                                        : '100%',
                                  }}>
                                  <Text style={styles.detailViolationFine}>
                                    {violationCase.penalties.fine.min === 0 &&
                                    violationCase.penalties.fine.max === 0
                                      ? violationCase.penalties.additional ||
                                        'Không có mức phạt tiền'
                                      : violationCase.penalties.fine.min ===
                                        violationCase.penalties.fine.max
                                      ? `${violationCase.penalties.fine.min.toLocaleString()}đ`
                                      : `${violationCase.penalties.fine.min.toLocaleString()}đ - ${violationCase.penalties.fine.max.toLocaleString()}đ`}
                                  </Text>
                                </View>
                                {(violationCase.penalties.points > 0 ||
                                  violationCase.penalties.additional) && (
                                  <View style={{maxWidth: '30%'}}>
                                    <Text style={styles.detailPointsValue}>
                                      {violationCase.penalties.points > 0
                                        ? `${
                                            violationCase.penalties.points
                                          } điểm${
                                            violationCase.penalties.additional
                                              ? `, ${violationCase.penalties.additional}`
                                              : ''
                                          }`
                                        : violationCase.penalties.additional ||
                                          'Không trừ điểm'}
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
                    <Text style={styles.emptyText}>
                      Không có dữ liệu vi phạm cho xe máy
                    </Text>
                  </View>
                )}
              </>
            )}
          </>
        )}

        <View style={styles.disclaimerContainer}>
          <Text style={styles.disclaimerText}>
            Lưu ý: Dữ liệu trên mang tính chất tham khảo, không đảm bảo chính
            xác hoàn toàn, bạn đọc có thể kiểm tra kỹ hơn tại website chính thức
            của Cục cảnh sát giao thông: csgt.vn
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
  violationAdditional: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 4,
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
  highlightedText: {
    backgroundColor: '#FFF2CC',
    fontWeight: 'bold',
    color: '#D94A59',
  },
});

export default TrafficFineScreen;
