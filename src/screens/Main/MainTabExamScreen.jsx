import React from 'react';
import {StatusBar, StyleSheet, Text, View} from 'react-native';
import {COLORS} from '../../utils/constants';

import MainExamTabView from '@components/MainExamTabView';
import TopContainerTab2 from '@components/TopContainerTab2';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const MainTabExamScreen = () => {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.lightGray} />
      <TopContainerTab2 />
      <MainExamTabView />
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 15
  },
});

export default MainTabExamScreen;
