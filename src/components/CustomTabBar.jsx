import React from 'react';
import {
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import FontAwesomeIcon from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';

const {width} = Dimensions.get('window');
const tabWidth = width / 5;

const getTabIconName = (routeName, focused) => {
  switch (routeName) {
    case 'course':
      return focused ? 'book' : 'book-outline';
    case 'lookup':
      return focused ? 'search' : 'search-outline';
    case 'new':
      return focused ? 'newspaper' : 'newspaper-outline';
    case 'profile':
      return focused ? 'person-circle' : 'person-circle-outline';
    default:
      return 'ellipse-outline';
  }
};

const labels = ['Khóa học', 'Tra cứu', 'Ôn - Thi', 'Tin tức', 'Cá nhân'];

const SIDE_CURVE = 35; //do cong cua 2 ben tren cung
const CURVE = 35; // chieu sau khi cong xuong 2 ben

const CustomTabBar = ({state, descriptors, navigation}) => {
  const insets = useSafeAreaInsets();
  const HEIGHT_TAB = 60 + insets.bottom;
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
            d={`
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
            `}
          />
        </Svg>
      </View>

      <View style={[styles.tabBar, {height: 60}]}>
        {state.routes.map((route, index) => {
          console.log('route?.name', route?.name);
          const isFocused = state.index === index;
          const onPress = () => {
            if (!isFocused) {
              navigation.navigate(route.name);
            }
          };

          const isMiddle = index === 2;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              onPress={onPress}
              style={styles.tabButton}>
              {isMiddle ? (
                <>
                  <View
                    style={[
                      styles.middleIcon,
                      {
                        backgroundColor: isFocused
                          ? 'red'
                          : 'rgb(180, 180, 180)',
                      },
                    ]}>
                    <FontAwesomeIcon name="car" color={'#fff'} size={26} />
                  </View>
                  <Text
                    style={{
                      color: isFocused ? 'red' : 'gray',
                      fontSize: 13,
                      marginTop: 30,
                    }}>
                    {labels[index]}
                  </Text>
                </>
              ) : (
                <>
                  <View style={styles.iconWrapper}>
                    <Ionicons
                      name={getTabIconName(route.name, isFocused)}
                      size={22}
                      color={isFocused ? 'red' : 'gray'}
                    />
                  </View>
                  <Text
                    style={{
                      color: isFocused ? 'red' : 'gray',
                      marginTop: 4,
                      fontSize: 12,
                    }}>
                    {labels[index]}
                  </Text>
                </>
              )}
            </Pressable>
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
    top: -30,
    zIndex: 10,

    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    alignItems: 'center',
  },
});

export default CustomTabBar;
