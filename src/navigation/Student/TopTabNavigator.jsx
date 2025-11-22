import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import React, {useEffect, useRef} from 'react';
import {View, Text, TouchableOpacity, ScrollView, StyleSheet, Dimensions} from 'react-native';
import { COLORS } from '@utils/constants';
import DetailPage from '@components/DetailPage';
import { PAGES_DATA, PAGES_DATA_MOTO } from '@data/Exam';
import { useLicense } from '@hooks/useLicense';

const TopTab = createMaterialTopTabNavigator();
const {width: screenWidth} = Dimensions.get('window');

// Custom Tab Bar
const CustomTabBar = ({ state, descriptors, navigation }) => {
  const scrollViewRef = useRef(null);
  const tabRefs = useRef([]);

  const scrollToCenter = (index) => {
    if (scrollViewRef.current && tabRefs.current[index]) {
      tabRefs.current[index].measureLayout(
        scrollViewRef.current,
        (x, y, width, height) => {
          // Tính toán chính xác để căn giữa tab
          const tabCenter = x + width / 2;
          const screenCenter = screenWidth / 2;
          const scrollPosition = tabCenter - screenCenter;
          
          scrollViewRef.current.scrollTo({
            x: Math.max(0, scrollPosition),
            animated: true,
          });
        },
        (error) => {
          // Fallback: scroll dựa trên index
          const estimatedTabWidth = 100;
          const estimatedPosition = index * estimatedTabWidth - screenWidth / 2;
          scrollViewRef.current.scrollTo({
            x: Math.max(0, estimatedPosition),
            animated: true,
          });
        }
      );
    }
  };

  useEffect(() => {
    // Delay để đảm bảo layout đã hoàn thành
    const timer = setTimeout(() => {
      scrollToCenter(state.index);
    }, 100);
    
    return () => clearTimeout(timer);
  }, [state.index]);

  return (
    <View style={styles.tabBarContainer}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
        style={styles.scrollView}
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = options.tabBarLabel || options.title || route.name;
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
              // Scroll đến giữa sau khi navigate
              setTimeout(() => scrollToCenter(index), 100);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              ref={ref => tabRefs.current[index] = ref}
              onPress={onPress}
              style={[
                styles.tabItem,
                isFocused && styles.tabItemActive
              ]}
            >
              <Text
                style={[
                  styles.tabLabel,
                  isFocused && styles.tabLabelActive
                ]}
              >
                {label}
              </Text>
              {isFocused && <View style={styles.indicator} />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const TopTabNavigator = () => {
  const license = useLicense();
  const isMotoBike = license === 'A1' || license === 'A';
  const pagesData = isMotoBike ? PAGES_DATA_MOTO : PAGES_DATA;

  return (
    <TopTab.Navigator
      tabBar={props => <CustomTabBar {...props} />}
    >
      {pagesData?.map(item => {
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

const styles = StyleSheet.create({
  tabBarContainer: {
    backgroundColor: 'white',
    elevation: 0,
    shadowOpacity: 0,
  },
  scrollView: {
    flexGrow: 0,
  },
  scrollContainer: {
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  tabItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    position: 'relative',
  },
  tabItemActive: {
    // Không cần style thêm
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '700', // Đậm hơn từ '600' lên '700'
    color: '#000', // Màu đen thay vì '#666'
    textAlign: 'center',
  },
  tabLabelActive: {
    fontWeight: '800',
    color: COLORS.mainTabExamRed,
  },
  indicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: COLORS.mainTabExamRed,
  },
});

export default TopTabNavigator;
