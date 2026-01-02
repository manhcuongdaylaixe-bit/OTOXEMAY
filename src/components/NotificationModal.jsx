import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {COLORS} from '@utils/constants';
import NotificationApiService from '@services/NotificationApiService';

const NotificationModal = ({visible, onClose, notifications = [], onNotificationRead, onMarkAllRead}) => {
  const insets = useSafeAreaInsets();
  const [localNotifications, setLocalNotifications] = useState(notifications);
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  // Update local state when props change
  React.useEffect(() => {
    setLocalNotifications(notifications);
  }, [notifications]);

  const getNotificationIcon = type => {
    switch (type) {
      case 'schedule':
        return <MaterialIcons name="event" size={28} color={COLORS.mainTabExamRed} />;
      case 'request':
        return <Ionicons name="person" size={28} color={COLORS.mainTabExamRed} />;
      case 'reminder':
        return <MaterialIcons name="assignment" size={28} color={COLORS.mainTabExamRed} />;
      case 'info':
        return <Ionicons name="information-circle" size={28} color={COLORS.mainTabExamRed} />;
      case 'success':
        return <Ionicons name="checkmark-circle" size={28} color="#4CAF50" />;
      case 'warning':
        return <Ionicons name="warning" size={28} color="#FF9800" />;
      case 'error':
        return <Ionicons name="close-circle" size={28} color="#F44336" />;
      default:
        return <Ionicons name="notifications" size={28} color={COLORS.mainTabExamRed} />;
    }
  };

  const handleNotificationPress = useCallback(async (notification, index) => {
    try {
      // Call API to mark as read
      if (notification._id && !notification.read) {
        await NotificationApiService.markAsRead(notification._id);
        
        // Update local state
        setLocalNotifications(prev => 
          prev.map((n, i) => i === index ? {...n, read: true, isRead: true} : n)
        );
        
        // Notify parent component
        if (onNotificationRead) {
          onNotificationRead(notification._id);
        }
      }
      
      // Handle custom onPress if provided
      if (notification.onPress) {
        notification.onPress();
      }
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  }, [onNotificationRead]);

  const handleMarkAllAsRead = useCallback(async () => {
    try {
      setIsMarkingAll(true);
      await NotificationApiService.markAllAsRead();
      
      // Update local state - mark all as read
      setLocalNotifications(prev => 
        prev.map(n => ({...n, read: true, isRead: true}))
      );
      
      // Notify parent component
      if (onMarkAllRead) {
        onMarkAllRead();
      }
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    } finally {
      setIsMarkingAll(false);
    }
  }, [onMarkAllRead]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}>
      <View style={styles.container}>
        <StatusBar
          barStyle="light-content"
          backgroundColor={COLORS.mainTabExamRed}
          translucent={false}
        />

        {/* Header */}
        <View style={[styles.header, {paddingTop: insets.top}]}>
          <TouchableOpacity
            onPress={onClose}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Ionicons
              name="chevron-back-outline"
              size={24}
              color="#fff"
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Thông báo</Text>
          <TouchableOpacity
            onPress={handleMarkAllAsRead}
            disabled={isMarkingAll || localNotifications.filter(n => !(n.read || n.isRead)).length === 0}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Ionicons
              name="checkmark-done-outline"
              size={24}
              color={localNotifications.filter(n => !(n.read || n.isRead)).length === 0 ? 'rgba(255,255,255,0.5)' : '#fff'}
            />
          </TouchableOpacity>
        </View>

        {/* Notification List */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            {paddingBottom: insets.bottom + 20},
          ]}
          showsVerticalScrollIndicator={false}>
          {localNotifications.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="notifications-off-outline" size={60} color="#ccc" />
              <Text style={styles.emptyText}>Chưa có thông báo mới</Text>
            </View>
          ) : (
            localNotifications.map((notification, index) => (
              <TouchableOpacity
                key={notification._id || notification.id || index}
                style={[
                  styles.notificationItem,
                  !(notification.read || notification.isRead) && styles.unreadItem,
                ]}
                onPress={() => handleNotificationPress(notification, index)}>
                <View style={styles.notificationIconContainer}>
                  <View style={styles.notificationIconWrapper}>
                    {getNotificationIcon(notification.type)}
                  </View>
                  {!(notification.read || notification.isRead) && <View style={styles.unreadDot} />}
                </View>

                <View style={styles.notificationContent}>
                  <Text style={styles.notificationTitle}>
                    {notification.title}
                  </Text>
                  <Text style={styles.notificationMessage}>
                    {notification.message}
                  </Text>
                  {notification.time && (
                    <Text style={styles.notificationTime}>
                      {notification.time}
                    </Text>
                  )}
                </View>

                <Ionicons
                  name="chevron-forward-outline"
                  size={18}
                  color="#999"
                />
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingHorizontal: 20,
    paddingVertical: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 15,
  },
  notificationItem: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginBottom: 8,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  unreadItem: {
    backgroundColor: '#fff8f0',
    borderLeftWidth: 3,
    borderLeftColor: COLORS.mainTabExamRed,
  },
  notificationIconContainer: {
    position: 'relative',
    marginRight: 12,
  },
  notificationIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  unreadDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.mainTabExamRed,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
});

export default NotificationModal;
