import {NavigationContainer} from '@react-navigation/native';
import React, {useEffect, useState} from 'react';

import {RealmProvider} from '@realm/react';

import {ActivityIndicator, Text, View} from 'react-native';
import RootStackNavigator from './src/navigation/RootStackNavigator';
import BootSplash from 'react-native-bootsplash';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import schemas from '@myrealm/schema';
import {initializeRealm, realmPath} from '@myrealm/initializeRealm';
import Toast, {BaseToast, ErrorToast} from 'react-native-toast-message';
import {COLORS, COLORS_EXAM} from '@utils/constants';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';

const toastConfig = {
  success: ({text1, text2, props}) => {
    return (
      <View
        style={{
          padding: 20,
          marginTop: 20,
          backgroundColor: COLORS.lightGray,
          borderColor: COLORS.mainTabExamRedBorderColor,
          borderWidth: 1,
          borderRadius: 20,
        }}>
        <Text
          style={{color: COLORS_EXAM.PASS, fontWeight: 'bold', fontSize: 16}}>
          {text1}
        </Text>
      </View>
    );
  },
  error: ({text1, text2, props}) => (
    <View
      style={{
        padding: 20,
        marginTop: 20,
        backgroundColor: COLORS.lightGray,
        borderColor: COLORS.mainTabExamRedBorderColor,
        borderWidth: 1,
        borderRadius: 20,
      }}>
      <Text style={{color: COLORS_EXAM.FAIL, fontWeight: 'bold', fontSize: 16}}>
        {text1}
      </Text>
    </View>
  ),
  customToast: ({text1, text2, props}) => (
    <View
      style={{
        height: 60,
        width: '90%',
        backgroundColor: props.backgroundColor || 'tomato',
        padding: 10,
        borderRadius: 5,
      }}>
      <Text style={{color: 'white', fontWeight: 'bold'}}>{text1}</Text>
      <Text style={{color: 'white'}}>{text2}</Text>
    </View>
  ),
};

export default function App() {
  const [realmReady, setRealmReady] = useState(false);
  useEffect(() => {
    try {
      const setup = async () => {
        await initializeRealm();
        setRealmReady(true);
      };
      setup();
    } catch (error) {
      console.error('Setup database gặp lỗi');
    }
  }, []);

  if (!realmReady) {
    return <ActivityIndicator size="large" style={{flex: 1}} />;
  }
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <BottomSheetModalProvider>
        <RealmProvider path={realmPath} schemaVersion={1} schema={schemas}>
          <NavigationContainer
            onReady={() => {
              BootSplash.hide();
            }}>
            <SafeAreaProvider>
              <RootStackNavigator />
            </SafeAreaProvider>
          </NavigationContainer>
          <Toast config={toastConfig} />
        </RealmProvider>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}
