import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Text,
} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import Ionicons from 'react-native-vector-icons/Ionicons';

const {width} = Dimensions.get('window');
const tabWidth = width / 5;

const getTabIconName = (routeName, focused) => {
  switch (routeName) {
    case 'course':
      return focused ? 'book' : 'book-outline';
    case 'lookup':
      return focused ? 'search' : 'search-outline';
    case 'exam':
      return focused ? 'pencil' : 'pencil-outline';
    case 'new':
      return focused ? 'newspaper' : 'newspaper-outline';
    case 'profile':
      return focused ? 'person-circle' : 'person-circle-outline';
    default:
      return 'ellipse-outline';
  }
};

const labels = ['Khóa học', 'Tra cứu', 'Ôn - Thi', 'Tin tức', 'Cá nhân'];

const CustomTabBar = ({state, descriptors, navigation}) => {
  return (
    <View style={styles.container}>
      <View style={styles.svgContainer}>
        <Svg width={width} height={70} viewBox={`0 0 ${width} 70`}>
          <Path
            fill="#fff"
            d={`
              M0,0
              H${width / 2 - tabWidth / 2}
              C${width / 2 - 40},0 ${width / 2 - 40},-40 ${width / 2},-40
              C${width / 2 + 40},-40 ${width / 2 + 40},0 ${width / 2 + tabWidth / 2},0
              H${width}
              V70
              H0
              Z
            `}
          />
        </Svg>
      </View>

      <View style={styles.tabBar}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const onPress = () => {
            if (!isFocused) {
              navigation.navigate(route.name);
            }
          };

          const isMiddle = index === 2;

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              onPress={onPress}
              style={isMiddle ? styles.middleButton : styles.tabButton}>
              <View style={isMiddle ? styles.middleIcon : styles.iconWrapper}>
                <Ionicons
                  name={getTabIconName(route.name, isFocused)}
                  size={isMiddle ? 28 : 24}
                  color={isFocused ? 'red' : 'gray'}
                />
                <Text
                  style={[styles.label, {color: isFocused ? 'red' : 'gray'}]}>
                  {labels[index]}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    width,
    height: 70,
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
    height: 70,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleButton: {
    position: 'absolute',
    top: -25,
    left: width / 2 - 25,
    zIndex: 10,
    alignItems: 'center',
  },
  middleIcon: {
    elevation: 5,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'red',
  },
  iconWrapper: {
    alignItems: 'center',
  },
  label: {
    marginTop: 4,
    fontSize: 12,
  },
});

export default CustomTabBar;
