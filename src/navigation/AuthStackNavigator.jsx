import {createNativeStackNavigator} from '@react-navigation/native-stack';
import LoginScreen from '../screens/Auth/LoginScreen';
import RegistrationScreen from '../screens/Auth/RegistrationScreen';
import ForgotPasswordEmailScreen from '../screens/Auth/ForgotPasswordEmailScreen';

const Stack = createNativeStackNavigator();

const AuthStackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={RegistrationScreen} />
      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPasswordEmailScreen}
      />
    </Stack.Navigator>
  );
};

export default AuthStackNavigator;
