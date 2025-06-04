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
import Ionicons from 'react-native-vector-icons/Ionicons';

const getTabIconName = (routeName, focused) => {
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
};

const labels = ['Khóa học', 'Tra cứu', 'Ôn-Thi', 'Đặt lịch', 'Cá nhân'];

const COLOR_GRAY = 'rgba(125, 123, 123, 1)';

const CustomTabBar = ({state, descriptors, navigation}) => {
  const insets = useSafeAreaInsets();
  const scaleValue = useRef(new Animated.Value(1)).current;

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
    <View style={[styles.container, {bottom: insets.bottom + 5}]}>
      <View style={[styles.tabBar, {height: 60}]}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const onPress = () => {
            if (!isFocused) {
              navigation.navigate(route.name);
            }
          };

          const isMiddle = index === 2;

          return (
            <>
              {isMiddle ? (
                <Pressable
                  key={route.key}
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
                      color: isFocused ? COLORS.mainTabExamRed : COLOR_GRAY,
                      fontSize: 20,
                      fontWeight: 700,
                      marginTop: 30,
                    }}>
                    {labels[index]}
                  </Text>
                </Pressable>
              ) : (
                <Pressable
                  key={route.key}
                  accessibilityRole="button"
                  onPress={onPress}
                  style={styles.tabButton}>
                  <View style={styles.iconWrapper}>
                    <Ionicons
                      name={getTabIconName(route.name, isFocused)}
                      size={25}
                      color={isFocused ? COLORS.mainTabExamRed : COLOR_GRAY}
                    />
                  </View>
                  <Text
                    style={{
                      color: isFocused ? COLORS.mainTabExamRed : COLOR_GRAY,
                      marginTop: 3,
                      fontSize: 12,
                      fontWeight: 500,
                    }}>
                    {labels[index]}
                  </Text>
                </Pressable>
              )}
            </>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: '97%',
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderColor: COLORS.mainTabExamRedBorderColor,
    borderWidth: 1,
    boxShadow: '0px 4px 4px 0px rgba(0, 0, 0, 0.2)',
  },
  // svgContainer: {
  //   position: 'absolute',
  //   top: 0,
  // },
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
    top: -30,
    zIndex: 10,

    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  iconWrapper: {
    alignItems: 'center',
  },
});

export default CustomTabBar;
