import IMAGE_DEFAULT from '@assets/logo.png';
import IMAGE_MAP from '@data/imageMap';
import signMap from '@data/signMap';
import {COLORS} from '@utils/constants';
import React from 'react';
import {Image, StyleSheet, Text, View} from 'react-native';
import Modal from 'react-native-modal';

const SignModal = ({visible, onClose, currentSign}) => {
  console.log('currentSign', currentSign);
  return (
    <Modal
      animationIn="zoomIn"
      animationOut="zoomOut"
      backdropOpacity={0.5}
      backdropTransitionOutTiming={0}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      hideModalContentWhileAnimating={true}
      useNativeDriver={true}
      isVisible={visible}>
      <View style={styles.modalContent}>
        <View style={{width: 'auto', height: '400'}}>
          <Image
            source={IMAGE_MAP[currentSign] || IMAGE_DEFAULT}
            style={styles.imageStyle}
            resizeMode="contain"
          />
        </View>

        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 40,
            gap: 5,
          }}>
          <Text
            style={{
              fontSize: 20,
              color: COLORS.mainTabExamRed,
              fontWeight: 600,
            }}>
            {currentSign || ''}
          </Text>
          <Text
            style={{
              fontSize: 18,
              color: 'black',
              fontWeight: 600,
            }}>
            {signMap[currentSign]?.name || ''}
          </Text>
          <Text style={{textAlign: 'justify', lineHeight: 18}}>
            {signMap[currentSign]?.des || ''}
          </Text>
        </View>
      </View>
    </Modal>
  );
};

export default SignModal;

const styles = StyleSheet.create({
  modalContent: {
    width: '100%',
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    alignSelf: 'center',
  },
  imageStyle: {
    flex: 1,
    width: '100%', // Chiếm toàn bộ chiều rộng của cha
    height: '100%', // Chiếm toàn bộ chiều cao của cha
  },
});
