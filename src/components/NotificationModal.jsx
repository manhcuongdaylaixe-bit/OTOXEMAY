import React from 'react';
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
import {COLORS} from '@utils/constants';

const NotificationModal = ({visible, onClose, notifications = []}) => {
  const insets = useSafeAreaInsets();

  const getNotificationIcon = type => {
    switch (type) {
      case 'schedule':
        return '📅';
      case 'request':
        return '👤';
      case 'reminder':
        return '📋';
      case 'info':
        return 'ℹ️';
      default:
        return '🔔';
    }
  };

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
          <View style={{width: 24}} />
        </View>

        {/* Notification List */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            {paddingBottom: insets.bottom + 20},
          ]}
          showsVerticalScrollIndicator={false}>
          {notifications.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🔔</Text>
              <Text style={styles.emptyText}>Chưa có thông báo mới</Text>
            </View>
          ) : (
            notifications.map((notification, index) => (
              <TouchableOpacity
                key={notification.id || index}
                style={[
                  styles.notificationItem,
                  !notification.read && styles.unreadItem,
                ]}
                onPress={() => {
                  // Handle notification click
                  if (notification.onPress) {
                    notification.onPress();
                  }
                }}>
                <View style={styles.notificationIconContainer}>
                  <Text style={styles.notificationIconLarge}>
                    {getNotificationIcon(notification.type)}
                  </Text>
                  {!notification.read && <View style={styles.unreadDot} />}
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
  emptyIcon: {
    fontSize: 60,
    marginBottom: 15,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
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
  notificationIconLarge: {
    fontSize: 32,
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
