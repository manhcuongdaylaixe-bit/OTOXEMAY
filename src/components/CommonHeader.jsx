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
  centerContent = null, // có thể là chuỗi hoặc component
  rightText = '',
}) => {
  const insert = useSafeAreaInsets();
  const navigation = useNavigation();
  const paddingTop = insert.top;
  return (
    <View style={{paddingTop, backgroundColor: COLORS.lightGray}}>
      <View style={styles.headerMain}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.lightGray} />
        <View style={styles.leftContainer}>
          {!hideLeft && (
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Ionicons
                name="chevron-back-outline"
                size={22}
                color={COLORS.mainTabExamRed}
              />
            </TouchableOpacity>
          )}
        </View>

        <View
          style={{
            position: 'absolute',
            right: 0,
            left: 0,
            alignItems: 'center',
          }}>
          <Text style={styles.centerText}>{centerContent}</Text>
        </View>

        <View style={styles.rightContainer}>
          <Text style={styles.sideText}>{rightText}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {},
  headerMain: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 15,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderBottomColor: COLORS.mainTabExamRedBorderColor,
    borderBottomWidth: 0.2,
    position: 'relative',
  },
  sideText: {
    fontSize: 16,
    color: '#007aff',
  },
  leftContainer: {
    // width: 30,
  },

  centerContainer: {
    position: 'absolute',
  },
  centerText: {
    fontSize: 18,
    fontWeight: 500,
    color: COLORS.mainTabExamRed,
  },
  rightContainer: {
    // width: 30,
    alignItems: 'center',
  },
});

export default CommonHeader;
