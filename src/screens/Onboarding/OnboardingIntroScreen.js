import React, {useState, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  ScrollView,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {COLORS} from '@utils/constants';
import {useNavigation} from '@react-navigation/native';
import Onboarding1 from '@assets/onboarding/Onboarding1.svg';
import Onboarding2 from '@assets/onboarding/Onboarding2.svg';
import Onboarding3 from '@assets/onboarding/Onboarding3.svg';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const onboardingData = [
  {
    id: '1',
    image: Onboarding1,
    title: 'Bước 1: Nắm chắc nền tảng',
    description: 'Bắt đầu với Tóm tắt Lý thuyết và Biển báo. Đây là kiến thức nền tảng, thường gặp nhiều nhất trong đề thi.',
  },
  {
    id: '2',
    image: Onboarding2,
    title: 'Bước 2: Ôn tập theo chủ đề',
    description: 'Học theo từng chủ đề sẽ dễ nhớ và dễ tập trung hơn. Làm lại các câu hỏi học, câu hay sai để nắm chắc phần trong lòng.',
  },
  {
    id: '3',
    image: Onboarding3,
    title: 'Bước 3: Thi thử',
    description: 'Làm đề thi thử giống thật để kiểm tra tốc độ, làm quen câu hỏi và tự tin bước vào kỳ thi.',
  },
];

const OnboardingIntroScreen = () => {
  const navigation = useNavigation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);

  const renderItem = ({item, index}) => {
    const ImageComponent = item.image;
    const isSmallScreen = screenHeight < 700;
    
    return (
      <ScrollView 
        style={styles.slide}
        contentContainerStyle={styles.slideContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.titleContainer}>
          <Text style={[styles.mainTitle, isSmallScreen && styles.mainTitleSmall]}>3 BƯỚC ÔN THI</Text>
          <Text style={[styles.mainTitle, isSmallScreen && styles.mainTitleSmall]}>HIỆU QUẢ</Text>
        </View>
        
        <View style={[styles.imageContainer, isSmallScreen && styles.imageContainerSmall]}>
          <ImageComponent 
            width={isSmallScreen ? 220 : 280} 
            height={isSmallScreen ? 220 : 280} 
          />
        </View>

        <View style={styles.textContainer}>
          <Text style={[styles.title, isSmallScreen && styles.titleSmall]}>{item.title}</Text>
          <Text style={[styles.description, isSmallScreen && styles.descriptionSmall]}>{item.description}</Text>
        </View>
      </ScrollView>
    );
  };

  const renderDot = (index) => (
    <View
      key={index}
      style={[
        styles.dot,
        currentIndex === index ? styles.activeDot : styles.inactiveDot,
      ]}
    />
  );

  const onScroll = (event) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const index = event.nativeEvent.contentOffset.x / slideSize;
    const roundIndex = Math.round(index);
    setCurrentIndex(roundIndex);
  };

  const goToNextSlide = () => {
    if (currentIndex < onboardingData.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    } else {
      // Navigate to OnboardingScreen (chọn hệ đào tạo)
      navigation.navigate('OnboardingScreen');
    }
  };

  const skipOnboarding = () => {
    // Skip to OnboardingScreen (chọn hệ đào tạo)
    navigation.navigate('OnboardingScreen');
  };

  const getItemLayout = (data, index) => ({
    length: screenWidth,
    offset: screenWidth * index,
    index,
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <FlatList
        ref={flatListRef}
        data={onboardingData}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        getItemLayout={getItemLayout}
      />

      {/* Dots Indicator */}
      <View style={styles.dotsContainer}>
        {onboardingData.map((_, index) => renderDot(index))}
      </View>

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.nextButton} onPress={goToNextSlide}>
          <Text style={styles.nextButtonText}>
            {currentIndex === onboardingData.length - 1 ? 'TIẾP THEO' : 'TIẾP THEO'}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.skipButton} onPress={skipOnboarding}>
          <Text style={styles.skipButtonText}>BỎ QUA</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  slide: {
    width: screenWidth,
    flex: 1,
  },
  slideContent: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 140,
    minHeight: screenHeight - 200,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  mainTitle: {
    fontSize: 33,
    fontWeight: 900,
    fontStyle: 'italic',
    color: COLORS.mainTabExamRed,
    textAlign: 'center',
  },
  mainTitleSmall: {
    fontSize: 28,
  },
  imageContainer: {
    width: '100%',
    height: 260,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 30,
  },
  imageContainerSmall: {
    height: 200,
    marginVertical: 20,
  },
  textContainer: {
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 10,
    marginTop: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    color: COLORS.mainTabExamRed,
    marginBottom: 15,
    textAlign: 'center',
  },
  titleSmall: {
    fontSize: 20,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: 'rgba(14, 40, 55, 1)',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 10,
    fontStyle: 'italic',
  },
  descriptionSmall: {
    fontSize: 13,
    lineHeight: 20,
    paddingHorizontal: 5,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: COLORS.mainTabExamRed,
  },
  inactiveDot: {
    backgroundColor: '#ddd',
  },
  buttonContainer: {
    paddingHorizontal: 20,
    // paddingBottom: 20,
  },
  nextButton: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
    marginBottom: 10,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  skipButton: {
    backgroundColor: 'transparent',
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.mainTabExamRed,
  },
  skipButtonText: {
    color: COLORS.mainTabExamRed,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default OnboardingIntroScreen;
