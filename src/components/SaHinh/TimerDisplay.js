import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {COLORS} from '@utils/constants';
import {TIMER_TYPE} from '@data/saHinhConfig';

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Component hiển thị thời gian bài tập và tổng thời gian
 * @param {number} exerciseTime - Thời gian còn lại bài tập (giây)
 * @param {number} totalTime - Tổng thời gian còn lại (giây)
 * @param {string} timerType - Loại timer: strict/penalty/none
 * @param {Object} exercise - Thông tin bài tập hiện tại
 */
const TimerDisplay = ({exerciseTime, totalTime, timerType, exercise}) => {
  const isExerciseWarning = exerciseTime > 0 && exerciseTime <= 10;
  const isTotalWarning = totalTime > 0 && totalTime <= 60;
  
  const getTimerColor = () => {
    if (exerciseTime <= 0) {
      return timerType === TIMER_TYPE.STRICT ? COLORS.mainTabExamRed : '#f59e0b';
    }
    return isExerciseWarning ? '#f59e0b' : COLORS.mainGreen;
  };

  return (
    <View style={styles.container}>
      <View style={styles.timerBox}>
        <Text style={styles.label}>Thời gian bài</Text>
        <Text style={[styles.time, {color: getTimerColor()}]}>
          {formatTime(Math.max(0, exerciseTime))}
        </Text>
        {timerType === TIMER_TYPE.STRICT && (
          <Text style={styles.hint}>Bắt buộc</Text>
        )}
        {timerType === TIMER_TYPE.PENALTY && (
          <Text style={styles.hint}>Trừ điểm</Text>
        )}
      </View>
      
      <View style={[styles.timerBox, styles.totalBox]}>
        <Text style={styles.label}>Tổng thời gian</Text>
        <Text style={[styles.time, isTotalWarning && styles.warningTime]}>
          {formatTime(totalTime)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  timerBox: {
    alignItems: 'center',
    flex: 1,
  },
  totalBox: {
    borderLeftWidth: 1,
    borderLeftColor: '#ddd',
  },
  label: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  time: {
    fontSize: 28,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  warningTime: {
    color: '#f59e0b',
  },
  hint: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
  },
});

export default TimerDisplay;
