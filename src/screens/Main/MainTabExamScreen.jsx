import {View, Text, StatusBar, StyleSheet, Button} from 'react-native';
import React from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import {COLORS} from '../../utils/constants';
import { useNavigation } from '@react-navigation/native';

const MainTabExamScreen = () => {
  const navigation = useNavigation();
  const handleGotoExam = () => {
    navigation.navigate('ExamScreen');
  };
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.lightGray} />
      <View>
        <Text>MainTabExamScreen</Text>
        <Button onPress={handleGotoExam} title="Thi thử" />
      </View>
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.lightGray,
  },
});

export default MainTabExamScreen;
