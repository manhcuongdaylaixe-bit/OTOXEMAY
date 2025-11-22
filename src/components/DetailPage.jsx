import {View, Text, FlatList, StyleSheet, Image} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import {COLORS} from '../utils/constants';
import ALL_SIGN_DATA from '@data/sign.json';
import ALL_SIGN_DATA_MOTO from '@data/sign_moto.json';
import IMAGE_MAP from '@data/imageMap';
import IMAGE_DEFAULT from '@assets/logo.png';
import { useLicense } from '@hooks/useLicense';

const DetailPage = ({route}) => {
  const {categoryKey} = route.params;
  const [signs, setSigns] = useState([]);
  const license = useLicense();
  const isMotoBike = license === 'A1' || license === 'A';

  useEffect(() => {
    const signData = isMotoBike ? ALL_SIGN_DATA_MOTO : ALL_SIGN_DATA;
    const relevantSigns = signData[categoryKey] || [];
    setSigns(relevantSigns);
  }, [categoryKey, isMotoBike]);

  const renderDetailPage = ({item}) => {
    const imageSource = IMAGE_MAP[item.img] || IMAGE_DEFAULT;
    return (
      <View style={styles.container}>
        <View style={styles.imageContainer}>
          <Image
            source={imageSource}
            style={styles.imageStyle}
            resizeMode="contain"
          />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.pageText}>{item.img} - {item.name}</Text>
          <Text style={styles.des}>{item.des}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={{backgroundColor: COLORS.lightGray}}>
      <FlatList
        nestedScrollEnabled={true}
        data={signs}
        key={item => item.id}
        renderItem={renderDetailPage}
        // showsVerticalScrollIndicator={false}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        // bounces={false}
        contentContainerStyle={{
          paddingBottom: 10,
        }}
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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.mainTabExamGrayBorderColor,
    paddingVertical: 10,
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
  textContainer: {
    flex: 0.75,
    alignSelf:'center',
    paddingRight: 10,
    paddingLeft: 5,
  },
  pageText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 3,
  },
  imageStyle: {
    flex: 1,
    width: '100%', // Chiếm toàn bộ chiều rộng của cha
    height: '100%', // Chiếm toàn bộ chiều cao của cha
  },
  des: {
    textAlign: 'justify',
    fontSize: 13,
  },
});

export default DetailPage;
