import LogoText from '@assets/Logo_Text_White.svg';
import { COLORS } from '@utils/constants';
import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AdminSaHinhExam = () => {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.container}>
      <View
        style={{
          backgroundColor: COLORS.mainTabExamRed,
          flex: 0.1,
          borderBottomLeftRadius: 40,
          paddingVertical: 10,
        }}>
        <View
          style={{
            display: 'flex',
            marginTop: insets.top,
            paddingHorizontal: 25,
          }}>
          <LogoText height={24} />
        </View>
      </View>

      <ScrollView style={{flex: 0.9}} bounces={false}>
        <SafeAreaView>
          <View style={styles.content}></View>
        </SafeAreaView>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
    alignItems: 'center',
  }
});

export default AdminSaHinhExam;
