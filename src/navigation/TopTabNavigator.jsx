import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import DetailPage from '../components/DetailPage';

const Tab = createMaterialTopTabNavigator();

const DetailTopTabNavigator = () => {
  return (
    <Tab.Navigator tabBarPosition="top">
      <Tab.Screen name="Home" component={DetailPage} />
      <Tab.Screen name="Profile" component={DetailPage} />
    </Tab.Navigator>
  );
};

export default DetailTopTabNavigator;
