import LogoText from '@assets/Logo_Text.svg';
import {licenseMapName} from '@data/Onboading';
import {useCaculateProgress} from '@hooks/useCaculateProgress';
import {useLicense} from '@hooks/useLicense';
import Ionicons from 'react-native-vector-icons/Ionicons';

import {COLORS} from '@utils/constants';
import React, {useEffect, useMemo, useState} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import ProgressBar from 'react-native-progress/Bar';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import NotificationModal from '@components/NotificationModal';

const TopContainerTab2 = () => {
  const insets = useSafeAreaInsets();
  const [progress, setProgress] = useState(0);
  const [progressExam, setProgressExam] = useState(0);
  const licenseValue = useLicense();
  const [containerWidth, setContainerWidth] = useState(0);
  const progressData = useCaculateProgress();
  const [showNotifications, setShowNotifications] = useState(false);

  // Mock notifications data for student
  const notifications = [
    {
      id: 1,
      type: 'info',
      title: 'Chúc mừng!',
      message: 'Bạn đã hoàn thành 50% chương trình học',
      time: '1 giờ trước',
      read: false,
    },
    {
      id: 2,
      type: 'reminder',
      title: 'Nhắc nhở',
      message: 'Bạn có 5 câu hỏi chưa hoàn thành trong chương 3',
      time: '3 giờ trước',
      read: false,
    },
    {
      id: 3,
      type: 'schedule',
      title: 'Lịch thi',
      message: 'Bạn có lịch thi ngày 15/08/2025',
      time: 'Hôm qua',
      read: true,
    },
  ];

  useEffect(() => {
    const caculateProgress = (
      progressData?.learn?.totalLearn / progressData?.learn?.totalQuestionLearn
    ).toFixed(2);
    const caculateProgressExam = (
      progressData?.exam?.totalExamDid
        ? progressData?.exam?.totalCorrectExam /
          progressData?.exam?.totalExamDid
        : 0
    ).toFixed(2);

    setProgress(caculateProgress);
    setProgressExam(caculateProgressExam);
  }, [progressData?.exam?.totalExamDid, progressData?.learn?.totalLearn]);

  const progressExamConvert = useMemo(() => {
    if (progressExam != null && progressExam > 0) {
      const num = Number(progressExam * 100);
      return num % 1 === 0 ? `${Math.round(num)}%` : `${num.toFixed(1)}%`;
    }
    return '0%';
  }, [progressExam]);

  const badgeNotification = useMemo(() => {
    const noti = 100;
    return noti >= 100 ? '99+' : `${noti}`;
  }, []);

  return (
    <View style={[styles.container, {paddingTop: insets.top + 5}]}>
      <NotificationModal
        visible={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={notifications}
      />

      <View style={styles.header}>
        <View></View>
        <View style={styles.mainHeader}>
          <LogoText height={24} />
        </View>
        <TouchableOpacity
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            position: 'relative',
          }}
          onPress={() => setShowNotifications(true)}>
          <Ionicons
            name="notifications"
            size={26}
            color={COLORS.mainTabExamRed}
          />
          {notifications.filter(n => !n.read).length > 0 && (
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationBadgeText}>
                {notifications.filter(n => !n.read).length}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.centerTop}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginVertical: 5,
          }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: COLORS.mainTabExamRed,
              textTransform: 'uppercase',
            }}>
            Tiến độ học tập
          </Text>
          <Text
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: COLORS.mainTabExamRed,
            }}>
            Hạng {licenseMapName[licenseValue]}
          </Text>
        </View>

        <View style={styles.progress}>
          <View
            style={styles.left}
            onLayout={event => {
              const {width} = event.nativeEvent.layout;
              setContainerWidth(width);
            }}>
            <ProgressBar
              progress={progress}
              width={containerWidth * 0.9}
              height={15}
              borderRadius={10}
              color={COLORS.mainTabExamRed}
              unfilledColor={'#D9D9D9'}
              borderWidth={0}
            />
            <View>
              <View style={[styles.progressStudy, {marginTop: 5}]}>
                <View style={styles.checkProgress}>
                  <Text style={styles.textProgess}>
                    {progressData?.learn?.totalLearn || 0}/
                    {progressData?.learn?.totalQuestionLearn || 0} câu
                  </Text>
                </View>
                <View
                  style={[
                    styles.checkProgress,
                    {flexDirection: 'row', columnGap: 20},
                  ]}>
                  <Text style={styles.textProgess}>
                    {progressData?.learn?.totalCorrectLearn || 0} đúng
                  </Text>
                  <Text style={styles.textProgess}>
                    {progressData?.learn?.totalWrongLearn || 0} sai
                  </Text>
                </View>
              </View>
              <View style={[styles.progressStudy]}>
                <View style={styles.checkProgress}>
                  <Text style={styles.textProgess}>
                    {progressData?.exam?.totalExamDid || 0}/
                    {progressData?.exam?.totalQuestionExam || 0} đề thi
                  </Text>
                </View>
                <View
                  style={[
                    styles.checkProgress,
                    {flexDirection: 'row', columnGap: 20},
                  ]}>
                  <Text style={styles.textProgess}>
                    {progressData?.exam?.totalCorrectExam || 0} đạt
                  </Text>
                  <Text style={styles.textProgess}>
                    {progressData?.exam?.totalWrongExam || 0} trượt
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.right}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: 400,
                marginBottom: 2,
                color: COLORS.mainTabExamRed,
              }}>
              Tỉ lệ đỗ
            </Text>
            <Text
              style={{
                fontSize: 24,
                fontWeight: 600,
                marginBottom: 2,
                color: COLORS.mainTabExamRed,
              }}>{`${progressExamConvert}`}</Text>
          </View>
        </View>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {},
  centerTop: {},

  header: {
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
  },
  mainHeader: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  textHeader: {
    color: COLORS.mainTabExamRed,
    fontSize: 22,
    fontWeight: 600,
  },
  progress: {
    position: 'relative',
    marginTop: 5,
    height: 90,
    backgroundColor: '#fff',
    alignSelf: 'center',
    borderRadius: 12,
    flexDirection: 'row',

    elevation: 5, // Thêm bóng nhẹ (Android)
    shadowColor: '#000', // Thêm bóng nhẹ (iOS)
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  checkProgress: {
    flexDirection: 'row',
    columnGap: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textProgess: {
    color: 'rgba(125, 123, 123, 1)',
    fontSize: 12,
    fontWeight: 500,
  },
  left: {
    paddingHorizontal: 15,
    paddingTop: 20,
    paddingBottom: 10,
    justifyContent: 'center',
    flex: 1,
    borderRightWidth: 0.6,
    borderRightColor: 'rgba(233, 233, 233, 1)',
    justifyContent: 'space-between',
  },
  right: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 15,
  },
  progressStudy: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
});

export default TopContainerTab2;
