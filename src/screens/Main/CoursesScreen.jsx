import React, {useCallback, useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Dimensions,
  FlatList,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {COLORS} from '../../utils/constants';
import TabBar from '../../components/TabBar';
import {PAGES_DATA} from '../../data/Exam';
import DetailPage from '../../components/DetailPage';

const {width: screenWidth} = Dimensions.get('window');

const ContentPage = React.memo(item => {
  return (
    <View style={styles.page}>
      <DetailPage itemTab={item} />
    </View>
  );
});

export default function CoursesScreen() {
  const [selectedTabIndex, setSelectedTabIndex] = useState(0);

  const flatListRef = useRef(null);
  const isScrollTriggeredByTab = useRef(false);

  // --- Đồng bộ hóa: TabBar -> FlatList ---
  const handleTabChange = useCallback(
    index => {
      if (selectedTabIndex !== index) {
        isScrollTriggeredByTab.current = true;
        setSelectedTabIndex(index);
        flatListRef.current?.scrollToIndex({index: index, animated: true});
      }
    },
    [selectedTabIndex],
  ); // Chỉ tạo lại hàm nếu selectedTabIndex thay đổi

  // --- Đồng bộ hóa: FlatList -> TabBar ---
  const onMomentumScrollEnd = useCallback(
    event => {
      // Nếu scroll này được kích hoạt bởi việc nhấn tab, bỏ qua cập nhật state từ scroll
      if (isScrollTriggeredByTab.current) {
        isScrollTriggeredByTab.current = false;
        return;
      }

      // Tính index mới dựa trên vị trí scroll ngang
      const newIndex = Math.round(
        event.nativeEvent.contentOffset.x / screenWidth,
      );

      // Chỉ cập nhật state nếu index thực sự thay đổi
      if (newIndex !== selectedTabIndex) {
        setSelectedTabIndex(newIndex);
      }
    },
    [selectedTabIndex, screenWidth],
  );

  // --- Tối ưu hóa: Cung cấp layout cho FlatList ---
  const getItemLayout = useCallback(
    (data, index) => ({
      length: screenWidth, // Chiều rộng của mỗi item
      offset: screenWidth * index, // Vị trí bắt đầu của item
      index,
    }),
    [screenWidth],
  ); // Chỉ phụ thuộc screenWidth (thường không đổi)

  // --- Render Item cho FlatList ---
  const renderItem = ({item}) => (
    <View style={{width: screenWidth}}>
      <ContentPage title={item.title} />
    </View>
  );

  // --- Xử lý khi người dùng bắt đầu chạm vào FlatList ---
  // Giúp đảm bảo rằng nếu người dùng ngắt quãng scroll tự động (do nhấn tab)
  // bằng cách chạm vào, thì lần scroll tiếp theo sẽ được coi là do người dùng vuốt.
  const onTouchStart = useCallback(() => {
    isScrollTriggeredByTab.current = false;
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.lightGray} />

      <View>
        <TabBar
          selectedTab={selectedTabIndex}
          onTabChange={handleTabChange}
          TABS={PAGES_DATA}
        />
      </View>

      <FlatList
        ref={flatListRef}
        data={PAGES_DATA}
        renderItem={renderItem}
        keyExtractor={item => item.key}
        horizontal // Chế độ ngang
        pagingEnabled // Bật chế độ phân trang
        showsHorizontalScrollIndicator={false} // Ẩn thanh cuộn ngang
        onMomentumScrollEnd={onMomentumScrollEnd} // Xử lý khi scroll dừng lại
        getItemLayout={getItemLayout} // Tối ưu hóa layout
        onTouchStart={onTouchStart} // Xử lý khi bắt đầu chạm
        initialNumToRender={2} // Tùy chọn: Render ít item hơn ban đầu
        maxToRenderPerBatch={2} // Tùy chọn: Giới hạn số item render mỗi batch
        windowSize={2} // Tùy chọn: Số lượng item render ngoài vùng nhìn thấy
        style={styles.flatList}
      />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightGray,
  },
  flatList: {
    flex: 1, // Đảm bảo FlatList chiếm hết không gian còn lại
  },
  page: {
    flex: 1,
  },
  pageText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});
