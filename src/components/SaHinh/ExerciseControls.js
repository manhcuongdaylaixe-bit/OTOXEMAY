import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {COLORS} from '@utils/constants';

/**
 * Component điều khiển navigation giữa các bài tập
 * @param {Function} onComplete - Hoàn thành bài hiện tại
 * @param {Function} onPause - Tạm dừng
 * @param {boolean} isPaused - Đang tạm dừng
 * @param {boolean} isLastExercise - Là bài cuối cùng
 * @param {boolean} disabled - Disable controls
 */
const ExerciseControls = ({
  onComplete,
  onPause,
  isPaused = false,
  isLastExercise = false,
  disabled = false,
}) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, styles.pauseButton, isPaused && styles.resumeButton]}
        onPress={onPause}
        disabled={disabled}
        activeOpacity={0.7}
      >
        <Text style={styles.pauseText}>
          {isPaused ? 'Tiếp tục' : 'Tạm dừng'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.completeButton, disabled && styles.disabled]}
        onPress={onComplete}
        disabled={disabled}
        activeOpacity={0.7}
      >
        <Text style={styles.completeText}>
          {isLastExercise ? 'Kết thúc' : 'Hoàn thành bài'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pauseButton: {
    backgroundColor: '#f3f4f6',
    marginRight: 8,
  },
  resumeButton: {
    backgroundColor: '#fef3c7',
  },
  pauseText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
  },
  completeButton: {
    backgroundColor: COLORS.mainGreen,
    marginLeft: 8,
  },
  completeText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  disabled: {
    opacity: 0.5,
  },
});

export default ExerciseControls;
