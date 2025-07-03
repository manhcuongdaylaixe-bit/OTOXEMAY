import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import DetailPage from '../components/DetailPage';
import {PAGES_DATA} from '../data/Exam';
import { COLORS } from '@utils/constants';

const TopTab = createMaterialTopTabNavigator();

const TopTabNavigator = () => {
  return (
    <TopTab.Navigator
      tabBarPosition="top"
      screenOptions={{
        tabBarLabelStyle: {fontSize: 13, fontWeight: 800},
        lazy: true,
        tabBarScrollEnabled: true,
        tabBarIndicatorStyle: {
          backgroundColor: COLORS.mainTabExamRed,
          height: 2,
        },
      }}>
      {PAGES_DATA?.map(item => {
        return (
          <TopTab.Screen
            key={item.id}
            name={item.key}
            component={DetailPage}
            options={{
              title: item.title,
            }}
            initialParams={{categoryKey: item.key}}
          />
        );
      })}
    </TopTab.Navigator>
  );
};

export default TopTabNavigator;
