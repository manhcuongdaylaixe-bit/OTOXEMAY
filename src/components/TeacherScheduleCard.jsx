/**
 * TeacherScheduleCard Component
 * Display today's schedule for teacher
 * Shows sessions with status, student info, and action buttons
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {COLORS} from '@utils/constants';

const SESSION_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

const TeacherScheduleCard = ({
  sessions = [],
  loading = false,
  onViewDetails,
  onCancelSession,
  onCompleteSession,
}) => {
  const handleCall = phone => {
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    }
  };

  const renderStatusBadge = status => {
    switch (status) {
      case SESSION_STATUS.PENDING:
        return (
          <View style={styles.statusPending}>
            <Text style={styles.statusPendingText}>Chưa bắt đầu</Text>
          </View>
        );
      case SESSION_STATUS.IN_PROGRESS:
        return (
          <View style={styles.statusInProgress}>
            <Text style={styles.statusInProgressText}>Đang diễn ra</Text>
          </View>
        );
      case SESSION_STATUS.COMPLETED:
        return (
          <View style={styles.statusCompleted}>
            <Text style={styles.statusCompletedText}>Hoàn tất</Text>
          </View>
        );
      case SESSION_STATUS.CANCELLED:
        return (
          <View style={styles.statusCancelled}>
            <Text style={styles.statusCancelledText}>Đã huỷ</Text>
          </View>
        );
      default:
        return null;
    }
  };

  const renderActions = session => {
    if (
      session.status === SESSION_STATUS.COMPLETED ||
      session.status === SESSION_STATUS.CANCELLED
    ) {
      return null;
    }

    return (
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => onCancelSession?.(session._id)}>
          <Ionicons name="close-circle" size={14} color="#fff" />
          <Text style={styles.cancelText}>Huỷ</Text>
        </TouchableOpacity>

        {session.status === SESSION_STATUS.IN_PROGRESS && (
          <TouchableOpacity
            style={styles.completeButton}
            onPress={() => onCompleteSession?.(session._id)}>
            <Ionicons name="checkmark-circle" size={14} color="#fff" />
            <Text style={styles.completeText}>Hoàn tất</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons
            name="calendar-outline"
            size={24}
            color={COLORS.mainTabExamRed}
          />
          <Text style={styles.headerTitle}>Lịch hôm nay</Text>
        </View>
        <TouchableOpacity style={styles.detailButton} onPress={onViewDetails}>
          <Text style={styles.detailText}>Xem chi tiết</Text>
          <Ionicons name="chevron-forward" size={18} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Table Header */}
      <View style={styles.tableHeader}>
        <Text style={[styles.tableHeaderText, styles.colTime]}>Ca học</Text>
        <Text style={[styles.tableHeaderText, styles.colStudent]}>
          Học viên
        </Text>
        <Text style={[styles.tableHeaderText, styles.colStatus]}>
          Trạng thái
        </Text>
        <Text style={[styles.tableHeaderText, styles.colAction]}>
          Hành động
        </Text>
      </View>

      {/* Loading */}
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={COLORS.mainTabExamRed} />
        </View>
      )}

      {/* Empty State */}
      {!loading && sessions.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Không có lịch học hôm nay</Text>
        </View>
      )}

      {/* Sessions List */}
      {!loading &&
        sessions.map((session, index) => (
          <View
            key={session._id || index}
            style={[
              styles.sessionRow,
              index === sessions.length - 1 && styles.sessionRowLast,
            ]}>
            {/* Time Column */}
            <View style={styles.colTime}>
              <Text style={styles.timeSlot}>{session.timeSlot}</Text>
              <Text style={styles.startTime}>{session.startTime}</Text>
            </View>

            {/* Student Column */}
            <View style={styles.colStudent}>
              <View style={styles.studentInfo}>
                <Text style={styles.studentName} numberOfLines={1}>
                  {session.student?.name || 'Chưa xác định'}
                </Text>
                <View style={styles.licenseBadge}>
                  <Text style={styles.licenseText}>{session.licenseType}</Text>
                </View>
              </View>
              {session.student?.phone && (
                <TouchableOpacity
                  onPress={() => handleCall(session.student.phone)}>
                  <Text style={styles.studentPhone}>
                    {session.student.phone}
                    {'  '}
                    <Text style={styles.callLink}>Gọi</Text>
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Status Column */}
            <View style={styles.colStatus}>
              {renderStatusBadge(session.status)}
            </View>

            {/* Action Column */}
            <View style={styles.colAction}>{renderActions(session)}</View>
          </View>
        ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  detailButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    color: '#333',
    fontSize: 14,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginBottom: 5,
  },
  tableHeaderText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  colTime: {
    width: 55,
  },
  colStudent: {
    flex: 1,
    paddingHorizontal: 5,
  },
  colStatus: {
    width: 85,
    alignItems: 'center',
  },
  colAction: {
    width: 70,
    alignItems: 'flex-end',
  },
  loadingContainer: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyContainer: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyText: {
    color: '#999',
    fontSize: 14,
  },
  sessionRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    alignItems: 'center',
  },
  sessionRowLast: {
    borderBottomWidth: 0,
  },
  timeSlot: {
    fontSize: 11,
    color: COLORS.mainTabExamRed,
    fontWeight: '600',
  },
  startTime: {
    fontSize: 11,
    color: COLORS.mainTabExamRed,
    fontWeight: '600',
  },
  studentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  studentName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#333',
    maxWidth: 80,
  },
  licenseBadge: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  licenseText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#333',
  },
  studentPhone: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  callLink: {
    color: COLORS.mainTabExamRed,
    fontWeight: '600',
  },
  statusPending: {
    backgroundColor: '#fff3cd',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPendingText: {
    fontSize: 10,
    color: '#856404',
  },
  statusInProgress: {
    backgroundColor: '#d1ecf1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusInProgressText: {
    fontSize: 10,
    color: '#0c5460',
  },
  statusCompleted: {
    backgroundColor: '#d4edda',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusCompletedText: {
    fontSize: 10,
    color: '#155724',
  },
  statusCancelled: {
    backgroundColor: '#f8d7da',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusCancelledText: {
    fontSize: 10,
    color: '#721c24',
  },
  actionButtons: {
    gap: 4,
  },
  cancelButton: {
    flexDirection: 'row',
    backgroundColor: '#ff0000',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    alignItems: 'center',
    gap: 3,
  },
  cancelText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  completeButton: {
    flexDirection: 'row',
    backgroundColor: '#28a745',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    alignItems: 'center',
    gap: 3,
  },
  completeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
});

export default TeacherScheduleCard;
