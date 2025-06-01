import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {COLORS} from '@utils/constants';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';

const CommonHeader = ({
  hideLeft = false,
  onLeftPress,
  centerContent = null,
  rightText = '',
  onRightPress,
}) => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const paddingTop = insets.top;

  const handleLeftPress = () => {
    if (onLeftPress) {
      onLeftPress();
    } else if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <View style={[styles.headerContainer, {paddingTop}]}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={'rgba(245, 245, 245, 0.5)'}
        translucent
      />
      <View style={styles.headerContent}>
        <View style={styles.leftSection}>
          {!hideLeft && (
            <TouchableOpacity
              onPress={handleLeftPress}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Ionicons
                name="chevron-back-outline"
                size={24}
                color={COLORS.mainTabExamRed}
              />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.centerSection}>
          {typeof centerContent === 'string' ? (
            <Text style={styles.centerText} numberOfLines={1}>
              {centerContent}
            </Text>
          ) : (
            centerContent
          )}
        </View>

        <View style={styles.rightSection}>
          {rightText ? (
            <TouchableOpacity onPress={onRightPress} disabled={!onRightPress} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Text style={styles.rightText}>{rightText}</Text>
            </TouchableOpacity>
          ) : (
            <View />
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: COLORS.lightGray,
    borderBottomColor: COLORS.mainTabExamRedBorderColor,
    borderBottomWidth: 0.2,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
  },
  leftSection: {
    width: 60,
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 8,
  },
  centerSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  rightSection: {
    width: 60,
    justifyContent: 'center',
    alignItems: 'center',
    paddingRight: 8,
  },
  centerText: {
    fontSize: 18,
    fontWeight: '500',
    color: COLORS.mainTabExamRed,
    textAlign: 'center',
  },
  rightText: {
    fontSize: 16,
    color: COLORS.mainTabExamRed,
    fontWeight: '500',
  },
});

export default CommonHeader;
