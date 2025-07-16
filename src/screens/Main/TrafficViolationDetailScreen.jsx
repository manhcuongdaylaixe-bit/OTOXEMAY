import {COLORS} from '@utils/constants';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useRoute, useNavigation} from '@react-navigation/native';

// Dữ liệu mẫu cho từng category
const violationData = {
  1: {
    // Làn, Vạch kẻ đường
    title: 'Làn, Vạch kẻ đường',
    violations: [
      {
        id: '1',
        title:
          'Điều khiển xe đi trên vỉa hè, trừ khi đi qua vỉa hè để vào nhà, cơ quan.',
        fine: '6.000.000đ - 8.000.000đ',
        points: '04 điểm',
        label: 'Vi phạm phạt từ',
      },
      {
        id: '2',
        title:
          'Chuyển làn đường không đúng nơi cho phép hoặc không có tín hiệu báo trước hoặc chuyển làn đường không đúng quy định "mỗi lần chuyển làn đường chỉ được phép chuyển sang một làn đường liền kề"',
        sections: [
          {
            label: 'Vi phạm phạt từ',
            fine: '600.000đ - 800.000đ',
            points: '04 điểm',
          },
          {
            label: 'Trên đường cao tốc',
            fine: '4.000.000đ - 6.000.000đ',
            points: '04 điểm',
          },
          {
            label: 'Gây tai nạn',
            fine: '20.000.000đ - 22.000.000đ',
            points: '10 điểm',
          },
        ],
      },
      {
        id: '3',
        title:
          'Điều khiển xe đi trên vỉa hè, trừ khi đi qua vỉa hè để vào nhà, cơ quan.',
        fine: '6.000.000đ - 8.000.000đ',
        points: '04 điểm',
        label: 'Vi phạm phạt từ',
      },
    ],
  },
  2: {
    // Biển báo, đèn tín hiệu
    title: 'Biển báo, đèn tín hiệu',
    violations: [
      {
        id: '1',
        title: 'Không chấp hành hiệu lệnh của đèn tín hiệu giao thông',
        fine: '4.000.000đ - 6.000.000đ',
        points: '04 điểm',
        label: 'Vi phạm phạt từ',
      },
      {
        id: '2',
        title: 'Không chấp hành hiệu lệnh của biển báo giao thông',
        fine: '1.000.000đ - 2.000.000đ',
        points: '02 điểm',
        label: 'Vi phạm phạt từ',
      },
    ],
  },
  3: {
    // Tốc độ, khoảng cách
    title: 'Tốc độ, khoảng cách',
    violations: [
      {
        id: '1',
        title: 'Chạy quá tốc độ cho phép từ 05-10 km/h',
        fine: '800.000đ - 1.200.000đ',
        points: '02 điểm',
        label: 'Vi phạm phạt từ',
      },
      {
        id: '2',
        title: 'Chạy quá tốc độ cho phép trên 20 km/h',
        fine: '4.000.000đ - 6.000.000đ',
        points: '04 điểm',
        label: 'Vi phạm phạt từ',
      },
    ],
  },
  4: {
    // Dừng xe, đỗ xe
    title: 'Dừng xe, đỗ xe',
    violations: [
      {
        id: '1',
        title: 'Dừng, đỗ xe ở nơi cấm dừng, cấm đỗ',
        fine: '800.000đ - 1.000.000đ',
        points: '02 điểm',
        label: 'Vi phạm phạt từ',
      },
      {
        id: '2',
        title: 'Dừng, đỗ xe trên đường cao tốc',
        fine: '3.000.000đ - 5.000.000đ',
        points: '04 điểm',
        label: 'Vi phạm phạt từ',
      },
    ],
  },
  5: {
    // Chuyển hướng, nhường đường
    title: 'Chuyển hướng, nhường đường',
    violations: [
      {
        id: '1',
        title: 'Không báo hiệu khi chuyển hướng',
        fine: '400.000đ - 600.000đ',
        points: '02 điểm',
        label: 'Vi phạm phạt từ',
      },
      {
        id: '2',
        title: 'Không nhường đường cho xe ưu tiên',
        fine: '2.000.000đ - 3.000.000đ',
        points: '04 điểm',
        label: 'Vi phạm phạt từ',
      },
    ],
  },
  6: {
    // Nồng độ cồn, chất kích thích
    title: 'Nồng độ cồn, chất kích thích',
    violations: [
      {
        id: '1',
        title: 'Điều khiển xe khi trong máu hoặc hơi thở có nồng độ cồn',
        fine: '6.000.000đ - 8.000.000đ',
        points: 'Thu giữ bằng lái',
        label: 'Vi phạm nghiêm trọng',
      },
      {
        id: '2',
        title: 'Sử dụng chất kích thích khi điều khiển xe',
        fine: '15.000.000đ - 20.000.000đ',
        points: 'Thu giữ bằng lái',
        label: 'Vi phạm nghiêm trọng',
      },
    ],
  },
  7: {
    // Lỗi khác
    title: 'Lỗi khác',
    violations: [
      {
        id: '1',
        title: 'Không có bằng lái xe',
        fine: '4.000.000đ - 6.000.000đ',
        points: 'Thu giữ xe',
        label: 'Vi phạm nghiêm trọng',
      },
      {
        id: '2',
        title: 'Sử dụng điện thoại khi lái xe',
        fine: '600.000đ - 800.000đ',
        points: '02 điểm',
        label: 'Vi phạm phạt từ',
      },
    ],
  },
};

const TrafficViolationDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const {categoryId} = route.params;

  const categoryData = violationData[categoryId] || {
    title: 'Không xác định',
    violations: [],
  };

  const renderViolationCard = violation => {
    // Nếu có sections (như trong ảnh với nhiều mức phạt)
    if (violation.sections) {
      return (
        <View key={violation.id} style={styles.violationCard}>
          <Text style={styles.violationTitle}>{violation.title}</Text>

          {violation.sections.map((section, index) => (
            <View key={index} style={styles.sectionContainer}>
              <View style={styles.sectionRow}>
                <Text style={styles.sectionLabel}>{section.label}</Text>
                <Text style={styles.pointsLabel}>Trừ điểm GPLX</Text>
              </View>
              <View style={styles.penaltyRow}>
                <Text style={styles.violationFine}>{section.fine}</Text>
                <Text style={styles.pointsValue}>{section.points}</Text>
              </View>
            </View>
          ))}
        </View>
      );
    }

    // Violation thường (một mức phạt)
    return (
      <View key={violation.id} style={styles.violationCard}>
        <Text style={styles.violationTitle}>{violation.title}</Text>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionLabel}>{violation.label}</Text>
          <Text style={styles.pointsLabel}>Trừ điểm GPLX</Text>
        </View>
        <View style={styles.penaltyRow}>
          <Text style={styles.violationFine}>{violation.fine}</Text>
          <Text style={styles.pointsValue}>{violation.points}</Text>
        </View>
      </View>
    );
  };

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
        <Text style={styles.headerTitle}>{categoryData.title}</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Content */}
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 20}}>
        {categoryData.violations.map(renderViolationCard)}

        {categoryData.violations.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Không có dữ liệu vi phạm</Text>
          </View>
        )}
      </ScrollView>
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
    paddingTop: 16,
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
  },
  penaltyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start', // Thay đổi từ flex-end thành flex-start
    // marginBottom: 8,
  },
  violationFine: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D94A59',
    flex: 1,
    marginRight: 16, // Thêm margin để tránh text dính vào nhau
    flexWrap: 'wrap', // Cho phép text xuống dòng
  },
  pointsContainer: {
    alignItems: 'flex-end',
    minWidth: 80, // Đảm bảo có đủ không gian cho "04 điểm"
  },
  pointsValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D94A59',
    textAlign: 'right', // Căn phải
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
  },
});

export default TrafficViolationDetailScreen;
