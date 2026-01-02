/**
 * AdminStatsCards Component
 * Display 3 stat cards for admin dashboard:
 * - Tổng số học viên
 * - Giáo viên
 * - Hồ sơ chờ duyệt
 */

import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {COLORS} from '@utils/constants';

const AdminStatsCards = ({
  totalStudents = 0,
  totalTeachers = 0,
  pendingTeachers = 0,
  onStudentsPress,
  onTeachersPress,
  onPendingPress,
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
        <Text style={styles.statLabel}>Tổng số học viên</Text>
        <Text style={styles.statNumber}>{totalStudents}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.statCard}
        onPress={onTeachersPress}
        activeOpacity={0.7}>
        <View style={styles.iconContainer}>
          <Ionicons name="person-outline" size={22} color={COLORS.mainTabExamRed} />
        </View>
        <Text style={styles.statLabel}>Giáo viên</Text>
        <Text style={styles.statNumber}>{totalTeachers}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.statCard}
        onPress={onPendingPress}
        activeOpacity={0.7}>
        <View style={styles.iconContainer}>
          <Ionicons name="calendar-outline" size={22} color={COLORS.mainTabExamRed} />
        </View>
        <Text style={styles.statLabel}>Hồ sơ chờ duyệt</Text>
        <Text style={styles.statNumber}>{pendingTeachers}</Text>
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
});

export default AdminStatsCards;
