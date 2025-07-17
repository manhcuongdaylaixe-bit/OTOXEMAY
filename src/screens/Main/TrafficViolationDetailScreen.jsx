import {COLORS} from '@utils/constants';
import React, {useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useRoute, useNavigation} from '@react-navigation/native';
import {useQuery} from '@realm/react';
import {ViolationCategory} from '@myrealm/schema';

const TrafficViolationDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const {categoryName} = route.params;

  // Query dữ liệu từ Realm
  const violationCategories = useQuery(ViolationCategory);

  const categoryData = useMemo(() => {
    if (!violationCategories) return null;
    return violationCategories.find(category => category.name === categoryName);
  }, [violationCategories, categoryName]);

  const currentViolations = useMemo(() => {
    if (!categoryData || !categoryData.violations) return [];
    return categoryData.violations;
  }, [categoryData]);

  const formatFineText = fine => {
    if (!fine) return 'Không xác định';
    
    // Check if both min and max are 0
    if (fine.min === 0 && fine.max === 0) {
      return null; // Will be handled separately to show additional info
    }
    
    if (fine.min === fine.max) {
      return `${fine.min.toLocaleString()}đ`;
    }
    return `${fine.min.toLocaleString()}đ - ${fine.max.toLocaleString()}đ`;
  };

  const formatPointsText = (points, additional) => {
    if (points > 0) {
      return `${points} điểm${additional ? `, ${additional}` : ''}`;
    } else if (additional) {
      return additional;
    } else {
      return 'Không trừ điểm';
    }
  };

  const renderViolationCard = violation => {
    if (!violation.cases || violation.cases.length === 0) {
      return null;
    }

    // Nếu có nhiều cases (như trong ảnh với nhiều mức phạt)
    if (violation.cases.length > 1) {
      return (
        <View key={violation.violation} style={styles.violationCard}>
          <Text style={styles.violationTitle}>{violation.violation}</Text>

          {violation.cases.map((violationCase, index) => (
            <View key={index} style={styles.sectionContainer}>
              <View style={styles.sectionRow}>
                <View style={{maxWidth: (violationCase.penalties.points > 0 || violationCase.penalties.additional) ? '70%' : '100%'}}>
                  <Text style={[styles.sectionLabel, {lineHeight: 16}]}>
                    {violationCase.description}
                  </Text>
                </View>
                {(violationCase.penalties.points > 0 || violationCase.penalties.additional) && (
                  <View style={{maxWidth: '30%'}}>
                    <Text style={styles.pointsLabel}>Trừ điểm GPLX</Text>
                  </View>
                )}
              </View>
              <View
                style={[
                  styles.penaltyRow,
                  index < violation.cases.length - 1 && {marginBottom: 8},
                ]}>
                <View style={{maxWidth: (violationCase.penalties.points > 0 || violationCase.penalties.additional) ? '70%' : '100%'}}>
                  <Text style={styles.violationFine}>
                    {violationCase.penalties.fine.min === 0 && violationCase.penalties.fine.max === 0
                      ? (violationCase.penalties.additional || 'Không có mức phạt tiền')
                      : formatFineText(violationCase.penalties.fine)
                    }
                  </Text>
                </View>

                {(violationCase.penalties.points > 0 || violationCase.penalties.additional) && (
                  <View style={{maxWidth: '30%'}}>
                    <Text style={styles.pointsValue}>
                      {formatPointsText(
                        violationCase.penalties.points,
                        violationCase.penalties.additional,
                      )}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>
      );
    }

    // Violation thường (một mức phạt) - không cần marginBottom vì chỉ có 1 phần tử
    const singleCase = violation.cases[0];
    return (
      <View key={violation.violation} style={styles.violationCard}>
        <Text style={styles.violationTitle}>{violation.violation}</Text>

        <View style={[styles.sectionRow]}>
          <View style={{maxWidth: (singleCase.penalties.points > 0 || singleCase.penalties.additional) ? '70%' : '100%'}}>
            <Text style={[styles.sectionLabel]}>
              {singleCase.description}
            </Text>
          </View>
          {(singleCase.penalties.points > 0 || singleCase.penalties.additional) && (
            <View style={{maxWidth: '30%'}}>
              <Text style={styles.pointsLabel}>Trừ điểm GPLX</Text>
            </View>
          )}
        </View>
        <View style={styles.penaltyRow}>
          <View style={{maxWidth: (singleCase.penalties.points > 0 || singleCase.penalties.additional) ? '70%' : '100%'}}>
            <Text style={styles.violationFine}>
              {singleCase.penalties.fine.min === 0 && singleCase.penalties.fine.max === 0
                ? (singleCase.penalties.additional || 'Không có mức phạt tiền')
                : formatFineText(singleCase.penalties.fine)
              }
            </Text>
          </View>

          {(singleCase.penalties.points > 0 || singleCase.penalties.additional) && (
            <View style={{maxWidth: '30%'}}>
              <Text style={styles.pointsValue}>
                {formatPointsText(
                  singleCase.penalties.points,
                  singleCase.penalties.additional,
                )}
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (!violationCategories) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#D94A59" />
          <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!categoryData) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Không tìm thấy dữ liệu</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Danh mục vi phạm không tồn tại</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{categoryData.name}</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Content */}
      <FlatList
        style={styles.container}
        data={currentViolations}
        renderItem={({item}) => renderViolationCard(item)}
        keyExtractor={item => item.violation}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 20}}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              Không có dữ liệu vi phạm cho danh mục này
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  placeholder: {
    width: 32,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  scrollView: {
    flex: 1,
  },
  violationCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  violationTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    lineHeight: 20,
  },
  sectionContainer: {
    // marginBottom: 8,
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
    // marginBottom: 8,
  },
  violationFine: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D94A59',
    flex: 1,
    marginRight: 16,
    flexWrap: 'wrap',
  },
  pointsValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D94A59',
    textAlign: 'right',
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
});

export default TrafficViolationDetailScreen;
