import React from 'react';
import {Button, StatusBar, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {COLORS} from '../../utils/constants';
import {getCurrentUser, signOut} from '../../services/authService';

export default function ProfileScreen({navigation}) {
  const user = getCurrentUser();
  const handleSignOut = async () => {
    try {
      await signOut();
      navigation.reset({
        index: 0,
        routes: [{name: 'Main', params: {screen: 'course'}}],
      });
    } catch (error) {
      console.error('error', error);
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.lightGray} />
      <View>
        <Text>ProfileScreen</Text>
        {user && <Button title="Đăng xuất" onPress={handleSignOut} />}
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.lightGray,
  },
});
