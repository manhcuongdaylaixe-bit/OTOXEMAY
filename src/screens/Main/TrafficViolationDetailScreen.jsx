import {COLORS} from '@utils/constants';
import React, {useState, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useRoute, useNavigation} from '@react-navigation/native';
import {useQuery} from '@realm/react';
import {ViolationCategory} from '@myrealm/schema';

const VEHICLE_TYPES = {
  CAR: 'oto',
  MOTORBIKE: 'xemay',
  COMMON: 'chung',
};

const TrafficViolationDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const {categoryName, vehicleType} = route.params;

  const [activeTab, setActiveTab] = useState(vehicleType || VEHICLE_TYPES.CAR);

  // Query dữ liệu từ Realm
  const violationCategories = useQuery(ViolationCategory);

  const categoryData = useMemo(() => {
    if (!violationCategories) return null;
    return violationCategories.find(category => category.name === categoryName);
  }, [violationCategories, categoryName]);

  const currentViolations = useMemo(() => {
    if (!categoryData || !categoryData.violations) return [];

    if (activeTab === VEHICLE_TYPES.COMMON) {
      // Hiển thị tất cả violations cho tab CHUNG
      return categoryData.violations;
    }

    // Lọc theo vehicleType nếu có, hoặc hiển thị tất cả nếu không có vehicleType
    return categoryData.violations.filter(violation => {
      // Nếu category có vehicleType và khác với activeTab thì không hiển thị
      if (categoryData.vehicleType && categoryData.vehicleType !== activeTab) {
        return false;
      }
      return true;
    });
  }, [categoryData, activeTab]);

  const renderTabButton = (title, vehicleType) => (
    <TouchableOpacity
      style={[styles.tabButton, activeTab === vehicleType && styles.activeTabButton]}
      onPress={() => setActiveTab(vehicleType)}>
      <Text
        style={[
          styles.tabButtonText,
          activeTab === vehicleType && styles.activeTabButtonText,
        ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const formatFineText = fine => {
    if (!fine) return 'Không xác định';
    if (fine.min === fine.max) {
      return `${fine.min.toLocaleString()}đ`;
    }
    return `${fine.min.toLocaleString()}đ - ${fine.max.toLocaleString()}đ`;
  };

  const formatPointsText = (points, additional) => {
    let result = '';
    if (points > 0) {
      result = `${points} điểm`;
    } else {
      result = 'Không trừ điểm';
    }

    if (additional) {
      result += `, ${additional}`;
    }

    return result;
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
                <Text style={styles.sectionLabel}>{violationCase.description}</Text>
                <Text style={styles.pointsLabel}>Trừ điểm GPLX</Text>
              </View>
              <View style={styles.penaltyRow}>
                <Text style={styles.violationFine}>
                  {formatFineText(violationCase.penalties.fine)}
                </Text>
                <Text style={styles.pointsValue}>
                  {formatPointsText(violationCase.penalties.points, violationCase.penalties.additional)}
                </Text>
              </View>
            </View>
          ))}
        </View>
      );
    }

    // Violation thường (một mức phạt)
    const singleCase = violation.cases[0];
    return (
      <View key={violation.violation} style={styles.violationCard}>
        <Text style={styles.violationTitle}>{violation.violation}</Text>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionLabel}>{singleCase.description}</Text>
          <Text style={styles.pointsLabel}>Trừ điểm GPLX</Text>
        </View>
        <View style={styles.penaltyRow}>
          <Text style={styles.violationFine}>
            {formatFineText(singleCase.penalties.fine)}
          </Text>
          <Text style={styles.pointsValue}>
            {formatPointsText(singleCase.penalties.points, singleCase.penalties.additional)}
          </Text>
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

      <View style={styles.container}>
        {/* Tab buttons */}
        <View style={styles.tabContainer}>
          {renderTabButton('XE Ô TÔ', VEHICLE_TYPES.CAR)}
          {renderTabButton('XE MÁY', VEHICLE_TYPES.MOTORBIKE)}
          {renderTabButton('CHUNG', VEHICLE_TYPES.COMMON)}
        </View>

        {/* Content */}
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingBottom: 20}}>

          {currentViolations.map(renderViolationCard)}

          {currentViolations.length === 0 && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                Không có dữ liệu vi phạm cho {activeTab === VEHICLE_TYPES.CAR ? 'ô tô' : activeTab === VEHICLE_TYPES.MOTORBIKE ? 'xe máy' : 'loại xe này'}
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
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
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 20,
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
    fontWeight: '400',
    color: '#333',
    marginBottom: 12,
    lineHeight: 20,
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
    marginBottom: 4,
  },
  penaltyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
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
