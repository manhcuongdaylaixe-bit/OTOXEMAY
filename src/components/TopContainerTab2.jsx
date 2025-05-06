import {licenseMapName} from '@data/Onboading';
import { getLicense } from '@storage/index';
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
      <Text
        style={{
          fontSize: 18,
          fontWeight: 500,
          color: '#fff',
          marginTop: 5,
          paddingHorizontal: 10,
        }}>
        Tiến độ học tập
      </Text>
      <View style={[styles.progress, {width: width - 20}]}>
        <View style={styles.left}>
          <ProgressBar progress={progress} width={200} />
          <View style={{flexDirection: 'row', columnGap: 5}}>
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
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  textHeader: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 600,
    textAlign: 'center',
  },
  progress: {
    marginTop: 5,
    height: 70,
    backgroundColor: '#fff',
    alignSelf: 'center',
    borderRadius: 10,
    padding: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  checkProgress: {
    flexDirection: 'row',
    columnGap: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  left: {alignItems: 'center', justifyContent: 'center'},
  right: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default TopContainerTab2;
