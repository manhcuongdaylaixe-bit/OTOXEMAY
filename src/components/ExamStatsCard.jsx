import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

/**
 * ExamStatsCard - Component hiển thị thống kê kết quả thi
 * @param {Array} results - Mảng kết quả thi [{date, time, score, status}]
 */
const ExamStatsCard = ({results = []}) => {
  return (
    <View style={styles.statsSection}>
      <Text style={styles.statsTitle}>Thống kê kết quả thi:</Text>

      {results.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Chưa có kết quả thi</Text>
        </View>
      ) : (
        <>
          <View style={styles.tableHeader}>
            <Text style={styles.tableHeaderText}>Ngày</Text>
            <Text style={styles.tableHeaderText}>Thời gian</Text>
            <Text style={styles.tableHeaderText}>Điểm</Text>
            <Text style={styles.tableHeaderText}>Trạng thái</Text>
          </View>

          {results.map((result, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={styles.tableCellText}>{result.date}</Text>
              <Text style={styles.tableCellText}>{result.time}</Text>
              <Text
                style={[
                  styles.tableCellText,
                  result.status === 'pass' ? styles.scorePass : styles.scoreFail,
                ]}>
                {result.score}
              </Text>
              <Text
                style={[
                  styles.tableCellText,
                  result.status === 'pass'
                    ? styles.statusPass
                    : styles.statusFail,
                ]}>
                {result.status === 'pass' ? 'ĐẠT' : 'TRƯỢT'}
              </Text>
            </View>
          ))}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  statsSection: {
    width: '100%',
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 15,
    color: '#333',
  },
  emptyContainer: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#6c757d',
    fontStyle: 'italic',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#e9ecef',
    paddingVertical: 10,
    paddingHorizontal: 5,
    borderRadius: 5,
    marginBottom: 5,
  },
  tableHeaderText: {
    flex: 1,
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#495057',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6',
  },
  tableCellText: {
    flex: 1,
    fontSize: 12,
    textAlign: 'center',
    color: '#495057',
  },
  scorePass: {
    color: '#28a745',
    fontWeight: 'bold',
  },
  scoreFail: {
    color: '#dc3545',
    fontWeight: 'bold',
  },
  statusPass: {
    color: '#28a745',
    fontWeight: 'bold',
  },
  statusFail: {
    color: '#dc3545',
    fontWeight: 'bold',
  },
});

export default ExamStatsCard;
