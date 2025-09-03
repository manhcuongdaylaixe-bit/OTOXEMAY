import IconMainTabIcon from '@assets/iconApp/mainTab.svg';
import {COLORS, TAB_NAME} from '@utils/constants';
import React, {useRef} from 'react';
import {
  Animated,
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Svg, {Path} from 'react-native-svg';
import Ionicons from 'react-native-vector-icons/Ionicons';

const {width} = Dimensions.get('window');
const tabWidth = width / 5;

const getTabLabels = (isAdmin = false) => {
  if (isAdmin) {
    return ['Trang Chủ', 'Đường Trường', 'Sa Hình', 'Cá Nhân'];
  } else {
    return ['Khóa học', 'Tra cứu', 'Ôn-Thi', 'Đặt lịch', 'Cá nhân'];
  }
};

const getTabIconName = (routeName, focused, isAdmin = false) => {
  if (isAdmin) {
    // Admin tab icons
    switch (routeName) {
      case 'AdminHome':
        return focused ? 'home' : 'home-outline';
      case 'AdminRoutes':
        return focused ? 'car' : 'car-outline';
      case 'AdminDiagram':
        return focused ? 'map' : 'map-outline';
      case 'AdminProfile':
        return focused ? 'person-circle' : 'person-circle-outline';
      default:
        return 'ellipse-outline';
    }
  } else {
    // Student tab icons
    switch (routeName) {
      case TAB_NAME.COURSE:
        return focused ? 'book' : 'book-outline';
      case TAB_NAME.LOOKUP:
        return focused ? 'search' : 'search-outline';
      case TAB_NAME.SCHEDULE:
        return focused ? 'newspaper' : 'newspaper-outline';
      case TAB_NAME.SETTING:
        return focused ? 'person-circle' : 'person-circle-outline';
      default:
        return 'ellipse-outline';
    }
  }
};

const COLOR_GRAY = 'rgba(125, 123, 123, 1)';
const SIDE_CURVE = 35; //do cong cua 2 ben tren cung
const CURVE = 35; // chieu sau khi cong xuong 2 ben

const CustomTabBar = ({state, descriptors, navigation, isAdmin = false}) => {
  const insets = useSafeAreaInsets();
  const HEIGHT_TAB = 60 + insets.bottom;
  const scaleValue = useRef(new Animated.Value(1)).current;
  const labels = getTabLabels(isAdmin);
  const tabCount = isAdmin ? 4 : 5;

  const onPressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.8, // Icon sẽ thu nhỏ lại một chút khi nhấn xuống
      useNativeDriver: true,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1, // Trở về kích thước ban đầu
      friction: 3, // Độ "nảy" của animation (giá trị càng thấp càng nảy nhiều)
      tension: 40, // Độ căng của animation
      useNativeDriver: true,
    }).start();
  };

  const animatedStyle = {
    transform: [{scale: scaleValue}],
  };

  return (
    <View style={[styles.container, {bottom: 0, height: HEIGHT_TAB}]}>
      <View style={styles.svgContainer}>
        <Svg
          width={width}
          height={HEIGHT_TAB}
          viewBox={`0 0 ${width} ${HEIGHT_TAB}`}>
          <Path
            fill="white"
            stroke="rgb(224, 224, 224)"
            strokeWidth={1}
            d={
              isAdmin ? 
              // Admin tabs - simple flat design (no curve for middle tab)
              `M0,0 H${width} V${HEIGHT_TAB} H0 Z` :
              // Student tabs - with curve for middle tab
              `
              M0,0
              H${width / 2 - tabWidth / 2 - SIDE_CURVE}
              C${width / 2 - CURVE},0 ${width / 2 - CURVE},${CURVE} ${
              width / 2
            },${CURVE}
              C${width / 2 + CURVE},${CURVE} ${width / 2 + CURVE},0 ${
              width / 2 + tabWidth / 2 + SIDE_CURVE
            },0
              H${width}
              V${HEIGHT_TAB}
              H0
              Z
            `
            }
          />
        </Svg>
      </View>

      <View style={[styles.tabBar, {height: 60}]}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const onPress = () => {
            if (!isFocused) {
              navigation.navigate(route.name);
            }
          };

          const isMiddle = index === 2 && !isAdmin; // Only show special middle tab for student tabs

          return (
            <React.Fragment key={route.key}>
              {isMiddle ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={onPress}
                  onPressIn={onPressIn}
                  onPressOut={onPressOut}
                  style={styles.tabButton}>
                  <Animated.View style={[styles.middleIcon, animatedStyle]}>
                    <IconMainTabIcon />
                  </Animated.View>
                  <Text
                    style={{
                      color: isFocused ? COLORS.mainTabExamRed : 'gray',
                      fontSize: 16,
                      fontWeight: 600,
                      marginTop: 35,
                    }}>
                    {labels[index]}
                  </Text>
                </Pressable>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  onPress={onPress}
                  style={styles.tabButton}>
                  <View style={styles.iconWrapper}>
                    <Ionicons
                      name={getTabIconName(route.name, isFocused, isAdmin)}
                      size={24}
                      color={isFocused ? COLORS.mainTabExamRed : 'gray'}
                    />
                  </View>
                  <Text
                    style={{
                      color: isFocused ? COLORS.mainTabExamRed : 'gray',
                      marginTop: 4,
                      fontSize: 12,
                      fontWeight: 600,
                    }}>
                    {labels[index]}
                  </Text>
                </Pressable>
              )}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width,
    backgroundColor: 'transparent',
  },
  svgContainer: {
    position: 'absolute',
    top: 0,
  },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleIcon: {
    position: 'absolute',
    top: -35,
    zIndex: 10,

    width: 63,
    height: 63,
    borderRadius: 40,
    backgroundColor: COLORS.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    alignItems: 'center',
  },
});

export default CustomTabBar;
