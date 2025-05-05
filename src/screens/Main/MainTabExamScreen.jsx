import React from 'react';
import {StatusBar, StyleSheet, View} from 'react-native';
import {COLORS} from '../../utils/constants';

import MainExamTabView from '@components/MainExamTabView';

const MainTabExamScreen = () => {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.lightGray} />
      <View style={styles.topContainer}></View>
      <View style={styles.bottomContainer}>
        <MainExamTabView />
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  topContainer: {flex: 0.35},
  bottomContainer: {
    flex: 0.65,
    padding: 20,
    backgroundColor: 'rgb(245, 245, 245)',
    position: 'relative',
  },
});

export default MainTabExamScreen;
