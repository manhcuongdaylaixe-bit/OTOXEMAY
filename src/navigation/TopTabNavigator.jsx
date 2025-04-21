import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import DetailPage from '../components/DetailPage';
import {PAGES_DATA} from '../data/Exam';

const TopTab = createMaterialTopTabNavigator();

const TAB_TOP_DATA = PAGES_DATA.map(item => {
  let component = null;
  switch (item) {
    case 'bienCam':
      component = DetailPage;
      break;
    case 'nguyHiem':
      component = DetailPage;
      break;
    case 'hieuLenh':
      component = DetailPage;
      break;
    case 'chiDan':
      component = DetailPage;
      break;
    case 'bienPhu':
      component = DetailPage;
      break;
    case 'caoToc':
      component = DetailPage;
      break;
    case 'vachKeDuong':
      component = DetailPage;
      break;
    case 'denTapLo':
      component = DetailPage;
      break;
    default:
      component = DetailPage;
      break;
  }
  return {
    ...item,
    component,
  };
});

const TopTabNavigator = () => {
  return (
    <TopTab.Navigator
      tabBarPosition="top"
      screenOptions={{
        tabBarLabelStyle: {fontSize: 14, fontWeight: 800},
        lazy: true,
        tabBarScrollEnabled: true,
      }}>
      {TAB_TOP_DATA?.map(item => {
        return (
          <TopTab.Screen
            key={item.id}
            name={item.key}
            component={item.component}
            options={{
              title: item.title,
            }}
          />
        );
      })}
    </TopTab.Navigator>
  );
};

export default TopTabNavigator;
