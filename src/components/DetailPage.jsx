import {View, Text, FlatList, StyleSheet, Image} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import {COLORS} from '../utils/constants';

const DATA_FAKE = [
  {
    id: 1,
    title:
      '22kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  },
  {id: 2, title: '12312'},
  {id: 3, title: '12312'},
  {id: 4, title: '12312'},
  {id: 5, title: '12312'},
  {id: 6, title: '12312'},
  {id: 7, title: '12312'},
  {id: 8, title: '12312'},
  {id: 9, title: '12312'},
  {id: 10, title: '12312'},
  {id: 11, title: '12312'},
  {id: 12, title: '12312'},
  {id: 13, title: '12312'},
  {id: 14, title: '12312'},
];

const DetailPage = ({route}) => {
  const { categoryKey } = route.params;
  const [signs, setSigns] = useState([]);

  useEffect(() => {
    const relevantSigns = ALL_SIGN_DATA[categoryKey] || [];
    setSigns(relevantSigns);
  }, [categoryKey]);

  const renderDetailPage = ({item}) => {
    return (
      <View style={styles.container}>
        <View style={styles.imageContainer}>
          <Image
            source={require('../assets/BienBao/BienCam/P.127a.png')}
            style={styles.imageStyle}
            resizeMode="contain"
          />
        </View>
        <View style={{flex: 0.75}}>
          <Text style={styles.pageText}>{item.title}</Text>
        </View>
      </View>
    );
  };

  return (
    <View>
      <FlatList
        nestedScrollEnabled={true}
        data={DATA_FAKE}
        key={item => item.id}
        renderItem={renderDetailPage}
        showsVerticalScrollIndicator={false}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={2}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.lightGray,
    flexDirection: 'row',
    minHeight: 100, // Hoặc đặt chiều cao tối thiểu nếu muốn
    width: '100%', // Chiếm toàn bộ chiều rộng nếu dùng trong FlatList
    borderBottomWidth: 0.2,
    borderBottomColor: COLORS.darkGray,
    paddingVertical: 10,
    paddingRight: 5,
  },
  imageContainer: {
    flex: 0.25, // Chiếm 25% chiều rộng
    height: 110,
    alignSelf: 'center',
    // backgroundColor: 'green',
    justifyContent: 'center', // Căn giữa ảnh theo chiều dọc
    alignItems: 'center', // Căn giữa ảnh theo chiều ngang
    padding: 5, // Thêm chút đệm xung quanh ảnh
  },
  pageText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  imageStyle: {
    flex: 1,
    width: '100%', // Chiếm toàn bộ chiều rộng của cha
    height: '100%', // Chiếm toàn bộ chiều cao của cha
  },
});

export default DetailPage;
