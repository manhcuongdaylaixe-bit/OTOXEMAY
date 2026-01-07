import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {COLORS} from '@utils/constants';
import ToastService from '@utils/toast';
import AuthApiService from '@services/AuthApiService';
import CommonHeader from '@components/CommonHeader';

const ChangePasswordScreen = () => {
  const navigation = useNavigation();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async () => {
    if (!currentPassword.trim()) {
      ToastService.showError('Vui lòng nhập mật khẩu hiện tại');
      return;
    }

    if (!newPassword.trim()) {
      ToastService.showError('Vui lòng nhập mật khẩu mới');
      return;
    }

    if (newPassword.length < 6) {
      ToastService.showError('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    if (newPassword !== confirmPassword) {
      ToastService.showError('Mật khẩu xác nhận không khớp');
      return;
    }

    if (currentPassword === newPassword) {
      ToastService.showError('Mật khẩu mới phải khác mật khẩu hiện tại');
      return;
    }

    try {
      setIsLoading(true);
      const response = await AuthApiService.changePassword(
        currentPassword,
        newPassword,
      );

      if (response.success) {
        ToastService.showSuccess('Đổi mật khẩu thành công');
        navigation.goBack();
      }
    } catch (error) {
      // Handle admin case
      if (error?.isAdmin) {
        ToastService.showError('Admin không thể đổi mật khẩu qua ứng dụng');
        return;
      }
      const errorMessage =
        error?.error || error?.message || 'Đổi mật khẩu thất bại';
      ToastService.showError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const renderPasswordInput = (
    value,
    setValue,
    placeholder,
    showPassword,
    setShowPassword,
  ) => (
    <View style={styles.inputContainer}>
      <Ionicons
        name="lock-closed-outline"
        size={20}
        color="#666"
        style={styles.inputIcon}
      />
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#999"
        secureTextEntry={!showPassword}
        value={value}
        onChangeText={setValue}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TouchableOpacity
        onPress={() => setShowPassword(!showPassword)}
        style={styles.eyeButton}>
        <Ionicons
          name={showPassword ? 'eye-outline' : 'eye-off-outline'}
          size={20}
          color="#666"
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <CommonHeader centerContent="Đổi mật khẩu" />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          {/* Icon */}
          <View style={styles.iconContainer}>
            <Ionicons name="key-outline" size={60} color={COLORS.mainTabExamRed} />
          </View>

          {/* Current Password */}
          <Text style={styles.label}>Mật khẩu hiện tại</Text>
          {renderPasswordInput(
            currentPassword,
            setCurrentPassword,
            'Nhập mật khẩu hiện tại',
            showCurrentPassword,
            setShowCurrentPassword,
          )}

          {/* New Password */}
          <Text style={styles.label}>Mật khẩu mới</Text>
          {renderPasswordInput(
            newPassword,
            setNewPassword,
            'Nhập mật khẩu mới (ít nhất 6 ký tự)',
            showNewPassword,
            setShowNewPassword,
          )}

          {/* Confirm Password */}
          <Text style={styles.label}>Xác nhận mật khẩu mới</Text>
          {renderPasswordInput(
            confirmPassword,
            setConfirmPassword,
            'Nhập lại mật khẩu mới',
            showConfirmPassword,
            setShowConfirmPassword,
          )}

          {/* Submit Button */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              isLoading && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Đổi mật khẩu</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  headerRight: {
    width: 32,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 40,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFEBEE',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 30,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 16,
  },
  eyeButton: {
    padding: 4,
  },
  submitButton: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 30,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ChangePasswordScreen;
