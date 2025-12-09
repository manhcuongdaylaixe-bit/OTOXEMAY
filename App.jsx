import {NavigationContainer} from '@react-navigation/native';
import React, {useEffect, useState} from 'react';

import {RealmProvider} from '@realm/react';

import {ActivityIndicator, Text, View, Alert} from 'react-native';
import RootStackNavigator from './src/navigation/RootStackNavigator';
import BootSplash from 'react-native-bootsplash';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import schemas from '@myrealm/schema';
import MigrationManager, {realmPath} from '@myrealm/migrationManager';
import Toast, {BaseToast, ErrorToast} from 'react-native-toast-message';
import {COLORS, COLORS_EXAM} from '@utils/constants';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import ToastService from '@utils/toast';
import {AuthProvider} from './src/context/AuthContext';
import localNotificationService from './src/services/localNotificationService';
import {TAB_NAME} from '@utils/constants';

// Component để tự động set topOffset dựa trên safe area
const SafeAreaToastProvider = ({children}) => {
  const insets = useSafeAreaInsets();
  
  useEffect(() => {
    // Set topOffset dựa trên safe area top của device
    const topOffset = insets.top + 10; // Thêm 10px buffer
    ToastService.setTopOffset(topOffset);
  }, [insets.top]);

  return children;
};

const toastConfig = {
  success: ({text1, text2, props}) => {
    return (
      <View
        style={{
          paddingHorizontal: 20,
          paddingVertical: 16,
          backgroundColor: COLORS.lightGray,
          borderColor: COLORS.mainTabExamRedBorderColor,
          borderWidth: 1,
          borderRadius: 20,
          marginHorizontal: 16,
          maxWidth: '90%',
          alignSelf: 'center',
        }}>
        <Text
          style={{
            color: COLORS_EXAM.PASS,
            fontWeight: 'bold',
            fontSize: 16,
            textAlign: 'center',
          }}>
          {text1}
        </Text>
      </View>
    );
  },
  error: ({text1, text2, props}) => (
    <View
      style={{
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: COLORS.lightGray,
        borderColor: COLORS.mainTabExamRedBorderColor,
        borderWidth: 1,
        borderRadius: 20,
        marginHorizontal: 16,
        maxWidth: '90%',
        alignSelf: 'center',
      }}>
      <Text
        style={{
          color: COLORS_EXAM.FAIL,
          fontWeight: 'bold',
          fontSize: 16,
          textAlign: 'center',
        }}>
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
  const [migrationStatus, setMigrationStatus] = useState('Initializing...');
  const navigationRef = React.useRef();

  useEffect(() => {
    setupDatabase();
    setupNotificationHandlers();
  }, []);

  const setupNotificationHandlers = () => {
    localNotificationService.setupHandlers((notification) => {
      const { screen, tab } = notification.data || {};
      console.log('📱 Navigating to:', screen, tab);
      
      if (navigationRef.current && screen) {
        // Navigate with delay to ensure navigation is ready
        setTimeout(() => {
          if (screen === 'StudentTabs' && tab) {
            // Navigate to specific tab
            navigationRef.current.navigate('StudentTabs', { screen: tab });
          } else {
            // Navigate to screen directly
            navigationRef.current.navigate(screen);
          }
        }, 200);
      }
    });
  };

  const setupDatabase = async () => {
    try {
      setMigrationStatus('Initializing database...');
      
      // Realm tự động check version và chạy migration nếu cần
      await MigrationManager.initialize();
      
      setMigrationStatus('Ready!');
      setRealmReady(true);
      
    } catch (error) {
      console.error('❌ Database setup failed:', error);
      
      Alert.alert(
        'Database Error',
        'Unable to initialize database. Please restart the app.',
        [
          {
            text: 'Retry',
            onPress: () => setupDatabase(),
          },
        ]
      );
    }
  };

  if (!realmReady) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff'}}>
        <ActivityIndicator size="large" color={COLORS.mainTabExamRed} />
        <Text style={{
          marginTop: 16, 
          textAlign: 'center',
          fontSize: 16,
          color: '#666',
          paddingHorizontal: 20
        }}>
          {migrationStatus}
        </Text>
      </View>
    );
  }
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <BottomSheetModalProvider>
        <RealmProvider 
          path={realmPath} 
          schemaVersion={MigrationManager.currentSchemaVersion} 
          schema={schemas}
          onError={(error) => {
            console.error('Realm Provider Error:', error);
            Alert.alert(
              'Database Error',
              'A database error occurred. Please restart the app.',
              [{ text: 'OK', onPress: () => setupDatabase() }]
            );
          }}
        >
          <AuthProvider>
            <NavigationContainer
              ref={navigationRef}
              onReady={() => {
                BootSplash.hide();
              }}>
              <SafeAreaProvider>
                <SafeAreaToastProvider>
                  <RootStackNavigator />
                </SafeAreaToastProvider>
              </SafeAreaProvider>
            </NavigationContainer>
          </AuthProvider>
          <Toast config={toastConfig} />
        </RealmProvider>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}
