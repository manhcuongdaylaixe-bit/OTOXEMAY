/**
 * TeacherStatsCards Component
 * Display 3 stat cards for teacher dashboard:
 * - Tổng số học viên của bạn
 * - Học viên đã hoàn thành
 * - Số ca dạy tuần này
 */

import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {COLORS} from '@utils/constants';

const TeacherStatsCards = ({
  totalStudents = 0,
  completedStudents = 0,
  sessionsThisWeek = 0,
  totalPlannedSessions = 21,
  onStudentsPress,
  onCompletedPress,
  onSessionsPress,
}) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.statCard}
        onPress={onStudentsPress}
        activeOpacity={0.7}>
        <View style={styles.iconContainer}>
          <Ionicons name="people-outline" size={22} color={COLORS.mainTabExamRed} />
        </View>
        <Text style={styles.statLabel}>Tổng số học viên{'\n'}của bạn</Text>
        <Text style={styles.statNumber}>{totalStudents}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.statCard}
        onPress={onCompletedPress}
        activeOpacity={0.7}>
        <View style={styles.iconContainer}>
          <Ionicons name="checkmark-circle-outline" size={22} color={COLORS.mainTabExamRed} />
        </View>
        <Text style={styles.statLabel}>Học viên đã{'\n'}hoàn thành</Text>
        <Text style={styles.statNumber}>{completedStudents}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.statCard}
        onPress={onSessionsPress}
        activeOpacity={0.7}>
        <View style={styles.iconContainer}>
          <Ionicons name="calendar-outline" size={22} color={COLORS.mainTabExamRed} />
        </View>
        <Text style={styles.statLabel}>Số ca dạy{'\n'}tuần này</Text>
        <Text style={styles.statNumber}>
          {sessionsThisWeek}
          <Text style={styles.statTotal}>/{totalPlannedSessions}</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    marginTop: 15,
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: COLORS.mainTabExamRedBorderColor,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 14,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
  },
  statTotal: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
  },
});

export default TeacherStatsCards;
