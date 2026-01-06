import React, {useState, useEffect, useContext} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {COLORS, USER_ROLES} from '@utils/constants';
import Sound from 'react-native-sound';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import LogoText from '@assets/Logo_Text_White.svg';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import SettingsModal from '@components/SaHinh/SettingsModal';
import ExamStatsCard from '@components/ExamStatsCard';
import {
  getSaHinhLicense,
  getSaHinhMode,
  getSaHinhExamOrder,
  setSaHinhLicense,
  setSaHinhMode,
  setSaHinhExamOrder,
} from '@storage/index';
import {AuthContext} from '../../context/AuthContext';
import AuthApiService from '../../services/AuthApiService';

const AdminRoutesScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const {user, signOut} = useContext(AuthContext);
  
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [currentLicense, setCurrentLicense] = useState('B');
  const [currentMode, setCurrentMode] = useState('exam');
  const [customExamOrder, setCustomExamOrder] = useState(null);
  const [checkingSubscription, setCheckingSubscription] = useState(false);

  // Check if user is teacher (needs subscription check)
  const isTeacher = user?.role === USER_ROLES.TEACHER;

  useEffect(() => {
    // Load settings from storage
    const license = getSaHinhLicense();
    const mode = getSaHinhMode();
    const examOrder = getSaHinhExamOrder();
    
    setCurrentLicense(license);
    setCurrentMode(mode);
    setCustomExamOrder(examOrder);
  }, []);

  const handleSaveSettings = (settings) => {
    // Save to storage
    setSaHinhLicense(settings.license);
    setSaHinhMode(settings.mode);
    setSaHinhExamOrder(settings.examOrder);
    
    // Update state
    setCurrentLicense(settings.license);
    setCurrentMode(settings.mode);
    setCustomExamOrder(settings.examOrder);
  };

  const handleStartExam = async () => {
    // For teachers, check subscription before starting
    if (isTeacher) {
      try {
        setCheckingSubscription(true);
        // silent = false (default) để show modal khi mất mạng vì đây là user action
        const {user, subscription} = await AuthApiService.getCurrentUserWithSubscription(false);
        
        // Check if account is locked (inactive status)
        if (user && user.status === 'inactive') {
          Alert.alert(
            'Tài khoản bị khóa',
            'Tài khoản của bạn đã bị khóa bởi Admin. Vui lòng liên hệ để được hỗ trợ.',
            [{text: 'Đồng ý', onPress: () => signOut()}]
          );
          return;
        }
        
        // Check if subscription is expired or inactive
        if (!subscription || !subscription.isActive) {
          Alert.alert(
            'Tài khoản hết hạn',
            'Gói đăng ký của bạn đã hết hạn. Vui lòng liên hệ Admin để gia hạn.',
            [{text: 'Đồng ý', onPress: () => signOut()}]
          );
          return;
        }
      } catch (error) {
        console.error('Failed to check subscription:', error);
        // // If can't check, signOut for safety
        // Alert.alert(
        //   'Lỗi kiểm tra',
        //   'Không thể kiểm tra tài khoản. Vui lòng đăng nhập lại.',
        //   [{text: 'Đồng ý', onPress: () => signOut()}]
        // );
        return;
      } finally {
        setCheckingSubscription(false);
      }
    }
    
    navigation.navigate('AdminSaHinhExam');
  };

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
          <View style={styles.content}>
            <Text style={styles.title}>GIẢ LẬP THI SÁT HẠCH LÁI XE</Text>
            <Text style={styles.subtitle}>BÀI THI SA HÌNH</Text>
            
            {/* Start Button */}
            <TouchableOpacity 
              style={[styles.startButton, checkingSubscription && styles.startButtonDisabled]} 
              onPress={handleStartExam}
              disabled={checkingSubscription}>
              {checkingSubscription ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.startButtonText}>BẮT ĐẦU CHẤM ĐIỂM</Text>
              )}
            </TouchableOpacity>

            {/* Stats Section */}
            <ExamStatsCard results={[]} />
          </View>
        </SafeAreaView>
      </ScrollView>

      <TouchableOpacity 
        style={[styles.settingsButton, {bottom: insets.bottom + 80}]}
        onPress={() => setSettingsVisible(true)}
      >
        <MaterialIcons name="settings" size={28} color="#fff" />
      </TouchableOpacity>

      <SettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
        onSave={handleSaveSettings}
        initialLicense={currentLicense}
        initialMode={currentMode}
        initialExamOrder={customExamOrder}
      />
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
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
    color: '#333',
  },
  subtitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    color: COLORS.mainTabExamRed,
    marginBottom: 30,
  },
  startButton: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 15,
    paddingHorizontal: 60,
    borderRadius: 25,
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    minWidth: 200,
    alignItems: 'center',
  },
  startButtonDisabled: {
    opacity: 0.7,
  },
  startButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  settingsButton: {
    position: 'absolute',
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.mainTabExamRed,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});

export default AdminRoutesScreen;
