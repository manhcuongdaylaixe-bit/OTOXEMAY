import IconMainTabIcon from '@assets/iconApp/mainTab.svg';
// Admin tab icons
import HouseIcon from '@assets/iconApp/house.svg';
import HouseActiveIcon from '@assets/iconApp/house-active.svg';
import LandPlotIcon from '@assets/iconApp/land-plot.svg';
import LandPlotActiveIcon from '@assets/iconApp/land-plot-active.svg';
import RoadIcon from '@assets/iconApp/road.svg';
import RoadActiveIcon from '@assets/iconApp/road-active.svg';
import UsersRoundIcon from '@assets/iconApp/users-round.svg';
import UsersRoundActiveIcon from '@assets/iconApp/users-round-active.svg';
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
    return ['Trang Chủ', 'Sa Hình', 'Đường Trường', 'Cá Nhân'];
  } else {
    return ['Khóa học', 'Tra cứu', 'Ôn-Thi', 'Đặt lịch', 'Cá nhân'];
  }
};

const getTabIcon = (routeName, focused, isAdmin = false) => {
  if (isAdmin) {
    // Admin tab icons - return SVG components
    switch (routeName) {
      case 'AdminHome':
        return focused ? (
          <HouseActiveIcon width={24} height={24} />
        ) : (
          <HouseIcon width={24} height={24} />
        );
      case 'AdminRoutes':
        return focused ? (
          <LandPlotActiveIcon width={24} height={24} />
        ) : (
          <LandPlotIcon width={24} height={24} />
        );
      case 'AdminDiagram':
        return focused ? (
          <RoadActiveIcon width={24} height={24} />
        ) : (
          <RoadIcon width={24} height={24} />
        );
      case 'AdminProfile':
        return focused ? (
          <UsersRoundActiveIcon width={24} height={24} />
        ) : (
          <UsersRoundIcon width={24} height={24} />
        );
      default:
        return <HouseIcon width={24} height={24} />;
    }
  } else {
    // Student tab icons - return icon names for Ionicons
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
              isAdmin
                ? // Admin tabs - simple flat design (no curve for middle tab)
                  `M0,0 H${width} V${HEIGHT_TAB} H0 Z`
                : // Student tabs - with curve for middle tab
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
                  style={[
                    styles.tabButton,
                    isAdmin && isFocused && styles.adminActiveTab
                  ]}>
                  <View style={styles.iconWrapper}>
                    {isAdmin ? (
                      getTabIcon(route.name, isFocused, isAdmin)
                    ) : (
                      <Ionicons
                        name={getTabIcon(route.name, isFocused, isAdmin)}
                        size={24}
                        color={isFocused ? COLORS.mainTabExamRed : 'gray'}
                      />
                    )}
                  </View>
                  <Text
                    style={{
                      color: isAdmin && isFocused ? 'white' : (isFocused ? COLORS.mainTabExamRed : 'gray'),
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
  adminActiveTab: {
    backgroundColor: COLORS.mainTabExamRed,
    borderRadius: 6,
    paddingVertical: 9,
  },
});

export default CustomTabBar;
