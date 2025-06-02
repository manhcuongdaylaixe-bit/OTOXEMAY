import {NavigationContainer} from '@react-navigation/native';
import React, {useEffect, useState} from 'react';

import {RealmProvider} from '@realm/react';

import {ActivityIndicator} from 'react-native';
import RootStackNavigator from './src/navigation/RootStackNavigator';
import BootSplash from 'react-native-bootsplash';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import schemas from '@myrealm/schema';
import {initializeRealm, realmPath} from '@myrealm/initializeRealm';
import Toast, { BaseToast, ErrorToast } from 'react-native-toast-message';

const toastConfig = {
  success: props => (
    <BaseToast
      {...props}
      style={{borderLeftColor: 'green'}}
      contentContainerStyle={{paddingHorizontal: 15}}
      text1Style={{
        fontSize: 15,
        fontWeight: '400',
      }}
      text2Style={{
        fontSize: 13,
      }}
    />
  ),
  error: props => (
    <ErrorToast
      {...props}
      style={{borderLeftColor: 'red'}}
      text1Style={{
        fontSize: 15,
      }}
      text2Style={{
        fontSize: 13,
      }}
    />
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
    <RealmProvider path={realmPath} schemaVersion={1} schema={schemas}>
      <NavigationContainer
        onReady={() => {
          BootSplash.hide();
        }}>
        <SafeAreaProvider>
          <RootStackNavigator />
        </SafeAreaProvider>
      </NavigationContainer>
      <Toast config={toastConfig}/>
    </RealmProvider>
  );
}
