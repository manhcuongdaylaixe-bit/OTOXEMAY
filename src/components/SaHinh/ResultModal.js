import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Modal} from 'react-native';
import {COLORS} from '@utils/constants';
import {PASS_SCORE} from '@data/saHinhConfig';

/**
 * Modal hiển thị kết quả bài thi sa hình
 * @param {boolean} visible - Hiển thị modal
 * @param {Object} result - Kết quả {score, errors, isDisqualified, disqualifyReason, completedExercises}
 * @param {Function} onClose - Đóng modal
 * @param {Function} onRetry - Thi lại
 */
const ResultModal = ({visible, result, onClose, onRetry}) => {
  if (!result) return null;

  const {score, errors, isDisqualified, disqualifyReason, completedExercises} = result;
  const isPassed = !isDisqualified && score >= PASS_SCORE;
  
  const totalDeducted = errors.reduce((sum, e) => sum + Math.abs(e.error.points || 0), 0);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={[styles.header, isPassed ? styles.passHeader : styles.failHeader]}>
            <Text style={styles.headerText}>
              {isPassed ? '🎉 ĐẠT' : '❌ KHÔNG ĐẠT'}
            </Text>
          </View>

          <View style={styles.content}>
            <View style={styles.scoreContainer}>
              <Text style={styles.scoreLabel}>Điểm số</Text>
              <Text style={[styles.score, isPassed ? styles.passScore : styles.failScore]}>
                {isDisqualified ? '0' : score}
              </Text>
              <Text style={styles.passNote}>Điểm đạt: {PASS_SCORE}</Text>
            </View>

            {isDisqualified && (
              <View style={styles.disqualifyBox}>
                <Text style={styles.disqualifyTitle}>Lý do truất quyền:</Text>
                <Text style={styles.disqualifyReason}>{disqualifyReason}</Text>
              </View>
            )}

            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{completedExercises?.length || 0}</Text>
                <Text style={styles.statLabel}>Bài hoàn thành</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{errors?.length || 0}</Text>
                <Text style={styles.statLabel}>Lỗi mắc phải</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>-{totalDeducted}</Text>
                <Text style={styles.statLabel}>Điểm trừ</Text>
              </View>
            </View>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.button, styles.closeButton]}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={styles.closeText}>Đóng</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.button, styles.retryButton]}
              onPress={onRetry}
              activeOpacity={0.7}
            >
              <Text style={styles.retryText}>Thi lại</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
  },
  header: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  passHeader: {
    backgroundColor: COLORS.mainGreen,
  },
  failHeader: {
    backgroundColor: COLORS.mainTabExamRed,
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    padding: 20,
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  scoreLabel: {
    fontSize: 14,
    color: '#666',
  },
  score: {
    fontSize: 56,
    fontWeight: 'bold',
  },
  passScore: {
    color: COLORS.mainGreen,
  },
  failScore: {
    color: COLORS.mainTabExamRed,
  },
  passNote: {
    fontSize: 12,
    color: '#999',
  },
  disqualifyBox: {
    backgroundColor: '#fef2f2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  disqualifyTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#991b1b',
    marginBottom: 4,
  },
  disqualifyReason: {
    fontSize: 14,
    color: '#7f1d1d',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  closeButton: {
    borderRightWidth: 1,
    borderRightColor: '#eee',
  },
  closeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  retryButton: {
    backgroundColor: COLORS.mainGreen,
  },
  retryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

export default ResultModal;
