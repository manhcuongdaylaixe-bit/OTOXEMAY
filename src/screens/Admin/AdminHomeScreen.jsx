import React, {useState, useEffect, useContext} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  ActivityIndicator,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {COLORS, USER_ROLES} from '@utils/constants';
import LogoText from '@assets/Logo_Text_White.svg';
import Ionicons from 'react-native-vector-icons/Ionicons';
import NotificationModal from '@components/NotificationModal';
import ContactButtons from '@components/ContactButtons';
import AdminStatsCards from '@components/AdminStatsCards';
import TeacherStatsCards from '@components/TeacherStatsCards';
import TeacherScheduleCard from '@components/TeacherScheduleCard';
import {useAdminType} from '@hooks/useAdminType';
import localNotificationService from '../../services/localNotificationService';
import {AuthContext} from '../../context/AuthContext';
import NotificationApiService from '../../services/NotificationApiService';
import AdminApiService from '../../services/AdminApiService';
import TeacherApiService from '../../services/TeacherApiService';
import {calculateTimeRemaining} from '../../utils/subscriptionHelper';

const AdminHomeScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [showNotifications, setShowNotifications] = useState(false);
  const {isAdmin, isTeacher, adminName} = useAdminType();
  const {user, subscription} = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [dashboardStats, setDashboardStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    pendingTeachers: 0,
  });
  // Teacher-specific state
  const [teacherStats, setTeacherStats] = useState({
    totalStudents: 0,
    completedStudents: 0,
    sessionsThisWeek: 0,
    totalPlannedSessions: 21,
  });
  const [todaySchedule, setTodaySchedule] = useState([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  // Fetch notifications and dashboard stats when component mounts
  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  // Refetch dashboard stats whenever screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (user) {
        if (isAdmin) {
          fetchDashboardStats();
        }
        if (isTeacher) {
          fetchTeacherDashboard();
          fetchTodaySchedule();
        }
      }
    }, [user, isAdmin, isTeacher])
  );

  const fetchTeacherDashboard = async () => {
    try {
      const response = await TeacherApiService.getDashboard();
      if (response.success) {
        setTeacherStats(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch teacher dashboard:', error);
    }
  };

  const fetchTodaySchedule = async () => {
    try {
      setLoadingSchedule(true);
      const response = await TeacherApiService.getTodaySchedule();
      if (response.success) {
        setTodaySchedule(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch today schedule:', error);
    } finally {
      setLoadingSchedule(false);
    }
  };

  const handleCancelSession = async (sessionId) => {
    try {
      await TeacherApiService.updateSessionStatus(sessionId, {status: 'cancelled'});
      fetchTodaySchedule();
    } catch (error) {
      console.error('Failed to cancel session:', error);
    }
  };

  const handleCompleteSession = async (sessionId) => {
    try {
      await TeacherApiService.updateSessionStatus(sessionId, {status: 'completed'});
      fetchTodaySchedule();
      fetchTeacherDashboard();
    } catch (error) {
      console.error('Failed to complete session:', error);
    }
  };

  const fetchDashboardStats = async () => {
    try {
      const response = await AdminApiService.getDashboard();
      if (response.success) {
        setDashboardStats(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    }
  };

  const fetchNotifications = async () => {
    try {
      setLoadingNotifications(true);
      const data = await NotificationApiService.getNotifications();
      setNotifications(data);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const handleNotificationRead = notificationId => {
    // Update local notification state when marked as read
    setNotifications(prev =>
      prev.map(n =>
        n._id === notificationId ? {...n, read: true, isRead: true} : n,
      ),
    );
  };

  const handleMarkAllRead = () => {
    // Update all notifications as read
    setNotifications(prev =>
      prev.map(n => ({...n, read: true, isRead: true})),
    );
  };

  return (
    <View style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={'#fff'} />

      <NotificationModal
        visible={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={notifications}
        onNotificationRead={handleNotificationRead}
        onMarkAllRead={handleMarkAllRead}
      />

      {/* Fixed Header */}
      <View style={[styles.fixedHeader, {paddingTop: insets.top}]}>
        <View style={styles.headerContent}>
          <View style={styles.mainHeader}>
            <LogoText height={35} />
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => setShowNotifications(true)}>
              <Ionicons name="notifications-outline" size={20} color={'#fff'} />
              {notifications.filter(n => !(n.read || n.isRead)).length > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>
                    {notifications.filter(n => !(n.read || n.isRead)).length}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            {/* <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="menu-outline" size={20} color={'#fff'} />
            </TouchableOpacity> */}
          </View>
        </View>

        <View style={styles.profileSection}>
          <View style={styles.profileInner}>
            <Image
              source={require('@assets/avatar/Thay-Cuong.png')}
              style={styles.avatar}
            />
            <View style={styles.profileInfo}>
              <Text
                style={styles.profileName}
                numberOfLines={1}
                ellipsizeMode="tail">
                {`Thầy ${adminName}` || 'Xin chào thầy'}
              </Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {isAdmin ? 'QUẢN TRỊ VIÊN' : 'GIÁO VIÊN DẠY LÁI'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Profile Container with Rounded Top */}
      <View style={styles.profileContainer}>
        {/* Scrollable Content */}
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingBottom: insets.bottom + 100}}>
          {/* Stats Cards - Only for Admin */}
          {isAdmin && (
            <AdminStatsCards
              totalStudents={dashboardStats.totalStudents}
              totalTeachers={dashboardStats.totalTeachers}
              pendingTeachers={dashboardStats.pendingTeachers}
              onStudentsPress={() => navigation.navigate('StudentList')}
              onTeachersPress={() => navigation.navigate('TeacherList')}
              onPendingPress={() => navigation.navigate('PendingTeachers')}
            />
          )}

          {/* Teacher Stats Cards */}
          {isTeacher && (
            <TeacherStatsCards
              totalStudents={teacherStats.totalStudents}
              completedStudents={teacherStats.completedStudents}
              sessionsThisWeek={teacherStats.sessionsThisWeek}
              totalPlannedSessions={teacherStats.totalPlannedSessions}
              onStudentsPress={() => {}}
              onCompletedPress={() => {}}
              onSessionsPress={() => {}}
            />
          )}

          {/* Teacher Schedule Card */}
          {isTeacher && (
            <TeacherScheduleCard
              sessions={todaySchedule}
              loading={loadingSchedule}
              onViewDetails={() => {}}
              onCancelSession={handleCancelSession}
              onCompleteSession={handleCompleteSession}
            />
          )}

          {/* Subscription Card - Only for Teacher */}
          {isTeacher && subscription && (
            <View style={styles.subscriptionCard}>
              <View style={styles.subscriptionCardHeader}>
                <Ionicons name="card" size={24} color={COLORS.mainTabExamRed} />
                <Text style={styles.subscriptionCardTitle}>
                  Thông tin gói đăng ký
                </Text>
              </View>

              <View style={styles.subscriptionCardBody}>
                <View style={styles.subscriptionInfoRow}>
                  <Text style={styles.subscriptionLabel}>Gói hiện tại:</Text>
                  <Text style={styles.subscriptionValue}>
                    {subscription.type === 'trial' ? 'Dùng thử' : 'PRO'}
                  </Text>
                </View>

                <View style={styles.subscriptionInfoRow}>
                  <Text style={styles.subscriptionLabel}>Ngày tới hạn:</Text>
                  <Text style={styles.subscriptionValue}>
                    {subscription.endDate
                      ? new Date(subscription.endDate).toLocaleDateString(
                          'vi-VN',
                        )
                      : 'Chưa xác định'}
                  </Text>
                </View>

                <View style={styles.subscriptionInfoRow}>
                  <Text style={styles.subscriptionLabel}>
                    Thời hạn còn lại:
                  </Text>
                  <View style={styles.daysRemainingBadgeLarge}>
                    <Text style={styles.daysRemainingTextLarge}>
                      {calculateTimeRemaining(subscription.endDate)?.text ||
                        'Đã hết hạn'}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.renewalButtonsContainer}>
                <Text style={styles.renewalHint}>
                  Liên hệ Admin để gia hạn gói
                </Text>
                <ContactButtons callLabel="Gọi điện" zaloLabel="Liên hệ Zalo" />
              </View>
            </View>
          )}

          {/* Notifications Section - Only for Admin */}
          {isAdmin && (
            <View style={styles.notificationSection}>
              <View style={styles.sectionTitleContainer}>
                <Text style={styles.notificationIcon}>🔔</Text>
                <Text style={styles.sectionTitle}>Thông báo & nhắc việc</Text>
              </View>

              <View style={styles.notificationItem}>
                <Text style={styles.notificationIconSmall}>👤</Text>
                <Text style={styles.notificationText}>
                  <Text style={styles.notificationBold}>Nguyễn Văn Cường</Text>{' '}
                  đã gửi yêu cầu đặt lịch cho bạn
                </Text>
              </View>

              <View style={styles.notificationItem}>
                <Text style={styles.notificationIconSmall}>📅</Text>
                <Text style={styles.notificationText}>
                  <Text style={styles.notificationBold}>Hoàng Thanh Lam</Text>{' '}
                  đã đặt lịch ngày 12/08/2025
                </Text>
              </View>

              <View style={styles.notificationItem}>
                <Text style={styles.notificationIconSmall}>📋</Text>
                <Text style={styles.notificationText}>
                  Bạn có 2 buổi chưa ghi số km học viên đã đi
                </Text>
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.mainTabExamRed,
  },
  fixedHeader: {
    backgroundColor: COLORS.mainTabExamRed,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    // paddingVertical: 15,
  },

  logo: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 10,
  },
  iconButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#ff0000',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  profileContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: 'hidden',
  },
  profileSection: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingHorizontal: 15,
    paddingTop: 5,
    paddingBottom: 15,
  },
  profileInner: {
    flexDirection: 'row',
    alignItems: 'center',
    // flex: 1,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'gray',
  },
  profileInfo: {
    marginLeft: 10,
    flex: 1,
    // overflow: 'hidden',
  },
  profileName: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
    overflow: 'hidden',
  },
  badge: {
    backgroundColor: '#ffd700',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  badgeWithSubscription: {
    marginVertical: 2,
  },
  badgeText: {
    color: COLORS.mainTabExamRed,
    fontSize: 11,
    fontWeight: 'bold',
  },
  subscriptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  subscriptionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  subscriptionBold: {
    fontWeight: '700',
    fontSize: 13,
    color: '#ffd700',
  },
  daysRemainingBadge: {
    backgroundColor: '#fff',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  daysRemainingText: {
    color: COLORS.mainTabExamRed,
    fontSize: 11,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 10,
  },
  scheduleSection: {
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  calendarIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  sectionTitle: {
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
  arrow: {
    fontSize: 20,
    color: '#333',
    marginLeft: 4,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginBottom: 15,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  tabActive: {
    flex: 1,
    paddingVertical: 8,
    fontSize: 12,
    color: COLORS.mainTabExamRed,
    textAlign: 'center',
    fontWeight: '600',
  },
  scheduleItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    alignItems: 'center',
  },
  scheduleLeft: {
    width: 50,
  },
  scheduleTime: {
    fontSize: 11,
    color: COLORS.mainTabExamRed,
    fontWeight: '600',
    lineHeight: 15,
  },
  scheduleMiddle: {
    flex: 1,
    marginLeft: 10,
  },
  studentName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  studentPhone: {
    fontSize: 12,
    color: '#999',
  },
  scheduleRight: {
    alignItems: 'center',
    marginHorizontal: 10,
  },
  levelBadge: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 4,
  },
  levelText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  packageText: {
    fontSize: 11,
    color: '#666',
  },
  scheduleActions: {
    alignItems: 'flex-end',
  },
  statusPending: {
    backgroundColor: '#fff3cd',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  statusPendingText: {
    fontSize: 10,
    color: '#856404',
  },
  statusInProgress: {
    backgroundColor: '#d1ecf1',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  statusInProgressText: {
    fontSize: 10,
    color: '#0c5460',
  },
  cancelButton: {
    flexDirection: 'row',
    backgroundColor: '#ff0000',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 4,
  },
  cancelIcon: {
    color: '#fff',
    fontSize: 14,
    marginRight: 4,
  },
  cancelText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  completeButton: {
    flexDirection: 'row',
    backgroundColor: '#28a745',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    alignItems: 'center',
  },
  completeIcon: {
    color: '#fff',
    fontSize: 14,
    marginRight: 4,
  },
  completeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  notificationSection: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  notificationIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  notificationItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    alignItems: 'center',
  },
  notificationIconSmall: {
    fontSize: 20,
    marginRight: 12,
  },
  notificationText: {
    flex: 1,
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  notificationBold: {
    fontWeight: 'bold',
    color: '#333',
  },
  // Subscription Card styles for Teacher
  subscriptionCard: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginTop: 15,
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  subscriptionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    gap: 10,
  },
  subscriptionCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  subscriptionCardBody: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 15,
  },
  subscriptionInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  subscriptionLabel: {
    fontSize: 14,
    color: '#666',
  },
  subscriptionValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  daysRemainingBadgeLarge: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 15,
  },
  daysRemainingTextLarge: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  renewalButtonsContainer: {
    marginTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 15,
  },
  renewalHint: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginBottom: 12,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.mainTabExamRed,
    marginHorizontal: 12,
    marginBottom: 20,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  testButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default AdminHomeScreen;
