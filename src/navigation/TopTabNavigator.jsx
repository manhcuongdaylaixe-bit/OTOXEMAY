import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import DetailPage from '../components/DetailPage';

const TopTab = createMaterialTopTabNavigator();

const TopTabNavigator = () => {
  return (
    <TopTab.Navigator tabBarPosition="top" initialRouteName="bienBaoCam">
      <TopTab.Screen name="bienBaoCam" component={DetailPage} />
      <TopTab.Screen name="bienBaoNguyHiem" component={DetailPage} />
    </TopTab.Navigator>
  );
};

export default TopTabNavigator;
