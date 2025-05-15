import React from 'react';
import {StatusBar, StyleSheet, Text, View} from 'react-native';
import {COLORS} from '../../utils/constants';

import MainExamTabView from '@components/MainExamTabView';
import TopContainerTab2 from '@components/TopContainerTab2';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MainTabExamScreen = () => {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.lightGray} />
      <View style={styles.topContainer}>
        <TopContainerTab2 />
      </View>
      <View style={styles.bottomContainer}>
        <MainExamTabView />
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  topContainer: {flex: 0.3},
  bottomContainer: {
    flex: 0.7,
    position: 'relative',
  },
});

export default MainTabExamScreen;
