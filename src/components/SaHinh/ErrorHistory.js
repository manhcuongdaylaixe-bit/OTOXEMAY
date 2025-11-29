import React from 'react';
import {View, Text, StyleSheet, ScrollView} from 'react-native';
import {COLORS} from '@utils/constants';

/**
 * Component hiển thị lịch sử các lỗi đã bấm
 * @param {Array} errors - Danh sách lỗi đã bấm [{error, exerciseId, timestamp}]
 * @param {number} maxDisplay - Số lỗi hiển thị tối đa
 */
const ErrorHistory = ({errors = [], maxDisplay = 5}) => {
  if (errors.length === 0) return null;

  const recentErrors = errors.slice(-maxDisplay).reverse();
  const totalDeducted = errors.reduce((sum, e) => sum + Math.abs(e.error.points || 0), 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Lỗi đã ghi nhận</Text>
        <Text style={styles.total}>-{totalDeducted} điểm</Text>
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.list}
      >
        {recentErrors.map((item, index) => (
          <View key={`${item.error.id}-${item.timestamp}`} style={styles.errorItem}>
            <Text style={styles.errorExercise}>Bài {item.exerciseId}</Text>
            <Text style={styles.errorName} numberOfLines={1}>
              {item.error.name}
            </Text>
            <Text style={styles.errorPoints}>
              {item.error.disqualify ? 'Truất' : item.error.points}
            </Text>
          </View>
        ))}
        
        {errors.length > maxDisplay && (
          <View style={[styles.errorItem, styles.moreItem]}>
            <Text style={styles.moreText}>+{errors.length - maxDisplay}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fef2f2',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#fecaca',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
    color: '#991b1b',
  },
  total: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
  },
  list: {
    flexDirection: 'row',
  },
  errorItem: {
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 8,
    minWidth: 80,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  errorExercise: {
    fontSize: 10,
    color: '#666',
  },
  errorName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    maxWidth: 100,
  },
  errorPoints: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
  },
  moreItem: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fee2e2',
  },
  moreText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#991b1b',
  },
});

export default ErrorHistory;
