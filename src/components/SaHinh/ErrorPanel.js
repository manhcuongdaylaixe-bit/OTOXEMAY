import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import ErrorItem from './ErrorItem';

/**
 * Panel hiển thị danh sách lỗi cho một bài tập
 * @param {Array} errors - Danh sách lỗi riêng của bài
 * @param {Array} commonErrors - Danh sách lỗi chung
 * @param {Function} onErrorPress - Callback khi bấm lỗi
 * @param {boolean} disabled - Disable tất cả
 */
const ErrorPanel = ({errors = [], commonErrors = [], onErrorPress, disabled = false}) => {
  return (
    <View style={styles.container}>
      {errors.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lỗi bài tập</Text>
          <View style={styles.grid}>
            {errors.map((error) => (
              <ErrorItem
                key={error.id}
                error={error}
                onPress={onErrorPress}
                disabled={disabled}
              />
            ))}
          </View>
        </View>
      )}
      
      {commonErrors.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lỗi chung</Text>
          <View style={styles.grid}>
            {commonErrors.map((error) => (
              <ErrorItem
                key={error.id}
                error={error}
                onPress={onErrorPress}
                disabled={disabled}
              />
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});

export default ErrorPanel;
