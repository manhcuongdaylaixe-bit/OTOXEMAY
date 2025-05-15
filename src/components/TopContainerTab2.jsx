import {licenseMapName} from '@data/Onboading';
import {getLicense} from '@storage/index';
import {COLORS} from '@utils/constants';
import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, useWindowDimensions, View} from 'react-native';
import ProgressBar from 'react-native-progress/Bar';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

const TopContainerTab2 = () => {
  const {width} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [progress, setProgress] = useState(0);
  const licenseValue = getLicense();
  const [containerWidth, setContainerWidth] = useState(0);
  useEffect(() => {
    const caculateProgress = 0.5;
    setProgress(
      caculateProgress < 0 || caculateProgress > 1 ? 0 : caculateProgress,
    );
  }, []);
  return (
    <View style={[styles.container, {paddingTop: insets.top + 5}]}>
      <View style={styles.header}>
        <Text style={styles.textHeader}>
          OTOXEMAY - {licenseMapName[licenseValue]}
        </Text>
      </View>
      <View style={styles.centerTop}>
        <Text
          style={{
            fontSize: 18,
            fontWeight: 600,
            color: COLORS.primary,
            marginTop: 5,
            paddingHorizontal: 10,
          }}>
          Tiến độ học tập
        </Text>
        <View style={[styles.progress, {width: width - 20}]}>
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
              color={COLORS.primary}
            />
            <View style={styles.progressStudy}>
              <View style={styles.checkProgress}>
                <Ionicons name="checkmark" size={20} color="#d4a700" />
                <Text>{'02'} đề đã luyện</Text>
              </View>
              <View style={styles.checkProgress}>
                <Ionicons name="close" size={20} color="red" />
                <Text>{'10'} câu sai</Text>
              </View>
            </View>
          </View>

          <View style={styles.right}>
            <Text style={{fontSize: 26, fontWeight: 600, marginBottom: 2}}>
              {`${progress * 100}%`}
            </Text>
            <Text>300/600 câu</Text>
          </View>
        </View>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerTop: {
    flex: 1,
    justifyContent: 'center',
  },

  header: {
    // marginBottom: 20
  },
  textHeader: {
    color: COLORS.primary,
    fontSize: 22,
    fontWeight: 600,
    textAlign: 'center',
  },
  progress: {
    position: 'relative',
    marginTop: 5,
    height: 80,
    backgroundColor: '#fff',
    alignSelf: 'center',
    borderRadius: 10,
    paddingHorizontal: 15,
    flexDirection: 'row',

    elevation: 2, // Thêm bóng nhẹ (Android)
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
  left: {
    // alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  right: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressStudy: {
    position: 'absolute',
    flexDirection: 'row',
    columnGap: 20,
    bottom: 5,
  },
});

export default TopContainerTab2;
