import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {COLORS} from '@utils/constants';
import {INITIAL_SCORE, PASS_SCORE} from '@data/saHinhConfig';

/**
 * Component hiển thị điểm số hiện tại
 * @param {number} score - Điểm hiện tại
 * @param {boolean} isDisqualified - Đã bị truất quyền
 */
const ScoreDisplay = ({score, isDisqualified = false}) => {
  const getScoreColor = () => {
    if (isDisqualified) return COLORS.mainTabExamRed;
    if (score >= PASS_SCORE) return COLORS.mainGreen;
    if (score >= 70) return '#f59e0b';
    return COLORS.mainTabExamRed;
  };

  const getStatus = () => {
    if (isDisqualified) return 'TRUẤT QUYỀN';
    if (score >= PASS_SCORE) return 'ĐẠT';
    return 'CHƯA ĐẠT';
  };

  return (
    <View style={styles.container}>
      <View style={styles.scoreBox}>
        <Text style={styles.label}>Điểm số</Text>
        <Text style={[styles.score, {color: getScoreColor()}]}>
          {isDisqualified ? '0' : score}
        </Text>
        <Text style={styles.total}>/ {INITIAL_SCORE}</Text>
      </View>
      <View style={[styles.statusBox, {backgroundColor: getScoreColor()}]}>
        <Text style={styles.status}>{getStatus()}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  scoreBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
  },
  score: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  total: {
    fontSize: 16,
    color: '#999',
    marginLeft: 4,
  },
  statusBox: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  status: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
  },
});

export default ScoreDisplay;
