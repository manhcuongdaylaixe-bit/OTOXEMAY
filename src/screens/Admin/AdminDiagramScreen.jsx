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
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import LogoText from '@assets/Logo_Text_White.svg';
import {useNavigation} from '@react-navigation/native';
import {AuthContext} from '../../context/AuthContext';
import AuthApiService from '../../services/AuthApiService';
import ExamStatsCard from '@components/ExamStatsCard';

const AdminDiagramScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const {user, signOut} = useContext(AuthContext);

  const [checkingSubscription, setCheckingSubscription] = useState(false);

  const isTeacher = user?.role === USER_ROLES.TEACHER;

  const handleStartExam = async () => {
    if (isTeacher) {
      try {
        setCheckingSubscription(true);
        const {user: currentUser, subscription} =
          await AuthApiService.getCurrentUserWithSubscription(false);

        if (currentUser && currentUser.status === 'inactive') {
          Alert.alert(
            'Tài khoản bị khóa',
            'Tài khoản của bạn đã bị khóa bởi Admin. Vui lòng liên hệ để được hỗ trợ.',
            [{text: 'Đồng ý', onPress: () => signOut()}],
          );
          return;
        }

        if (!subscription || !subscription.isActive) {
          Alert.alert(
            'Tài khoản hết hạn',
            'Gói đăng ký của bạn đã hết hạn. Vui lòng liên hệ Admin để gia hạn.',
            [{text: 'Đồng ý', onPress: () => signOut()}],
          );
          return;
        }
      } catch (error) {
        console.error('Failed to check subscription:', error);
        return;
      } finally {
        setCheckingSubscription(false);
      }
    }

    navigation.navigate('AdminDuongTruongExam');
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
            <Text style={styles.subtitle}>BÀI THI ĐƯỜNG TRƯỜNG</Text>

            <TouchableOpacity
              style={[
                styles.startButton,
                checkingSubscription && styles.startButtonDisabled,
              ]}
              onPress={handleStartExam}
              disabled={checkingSubscription}>
              {checkingSubscription ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.startButtonText}>BẮT ĐẦU CHẤM ĐIỂM</Text>
              )}
            </TouchableOpacity>

            <ExamStatsCard results={[]} />
          </View>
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
});

export default AdminDiagramScreen;
