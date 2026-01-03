import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  Alert,
  ScrollView,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import QRCode from 'react-native-qrcode-svg';
import {COLORS} from '@utils/constants';
import Share from 'react-native-share';
import ViewShot from 'react-native-view-shot';
import CommonHeader from '@components/CommonHeader';

const IOS_LINK = 'https://apps.apple.com/app/id6747442381';
const ANDROID_LINK = 'https://play.google.com/store/apps/details?id=com.otoxemay';

// QR Card Component with its own buttons
function QRCardWithActions({platform, link, viewShotRef}) {
  const platformLabel = platform === 'ios' ? 'iOS' : 'Android';
  const platformIcon = platform === 'ios' ? 'logo-apple' : 'logo-google-playstore';

  const handleSaveImage = async () => {
    try {
      if (!viewShotRef.current) {
        Alert.alert('Lỗi', 'Không thể lưu ảnh');
        return;
      }

      const uri = await viewShotRef.current.capture();
      
      await Share.open({
        url: `file://${uri}`,
        type: 'image/png',
        title: 'Lưu mã QR',
        message: `Tải ứng dụng OTOXEMAY - ${platformLabel}`,
        subject: 'OTOXEMAY - Học lái xe',
        failOnCancel: false,
      });
    } catch (error) {
      console.error('Error saving image:', error);
      if (error.message !== 'User did not share') {
        Alert.alert('Lỗi', 'Không thể lưu ảnh');
      }
    }
  };

  const handleShareLink = async () => {
    try {
      const message = `Tải ứng dụng OTOXEMAY - ${platformLabel}\n\n${link}`;
      
      await Share.open({
        message,
        title: `Chia sẻ ứng dụng OTOXEMAY (${platformLabel})`,
        subject: 'OTOXEMAY - Học lái xe',
        failOnCancel: false,
      });
    } catch (error) {
      console.error('Error sharing:', error);
      if (error.message !== 'User did not share') {
        Alert.alert('Lỗi', 'Không thể chia sẻ link');
      }
    }
  };

  return (
    <View style={styles.cardContainer}>
      <ViewShot ref={viewShotRef} options={{format: 'png', quality: 1.0}}>
        <View style={styles.qrCard}>
          <View style={styles.qrCardInner}>
            <QRCode value={link} size={280} />
          </View>
          
          <View style={styles.footer}>
            <View style={styles.platformRow}>
              <Icon name={platformIcon} size={20} color="#fff" />
              <Text style={styles.brandName}>{platformLabel}</Text>
            </View>
            <Text style={styles.tagline}>
              Học dễ - Hiểu sâu - Thi đạt - Lái an toàn
            </Text>
          </View>
        </View>
      </ViewShot>

      {/* Action Buttons for this card */}
      <View style={styles.cardActions}>
        <Pressable style={styles.actionButton} onPress={handleSaveImage}>
          <Icon name="download-outline" size={20} color={COLORS.mainTabExamRed} />
          <Text style={styles.actionButtonText}>Lưu ảnh</Text>
        </Pressable>

        <Pressable style={styles.actionButton} onPress={handleShareLink}>
          <Icon name="share-social-outline" size={20} color={COLORS.mainTabExamRed} />
          <Text style={styles.actionButtonText}>Chia sẻ link</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function AppShareScreen() {
  const insets = useSafeAreaInsets();
  const iosViewShotRef = React.useRef();
  const androidViewShotRef = React.useRef();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <CommonHeader centerContent="Giới thiệu App" />
      
      {/* Scrollable Content */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          {paddingBottom: insets.bottom + 20}
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* iOS Card */}
        <QRCardWithActions 
          platform="ios" 
          link={IOS_LINK} 
          viewShotRef={iosViewShotRef}
        />

        {/* Android Card */}
        <QRCardWithActions 
          platform="android" 
          link={ANDROID_LINK} 
          viewShotRef={androidViewShotRef}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    alignItems: 'center',
    gap: 35,
  },
  cardContainer: {
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
  },
  qrCard: {
    backgroundColor: COLORS.mainTabExamRed,
    borderRadius: 15,
    overflow: 'hidden',
    width: 320,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  qrCardInner: {
    backgroundColor: '#fff',
    margin: 10,
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
  },
  footer: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  platformRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 12,
    color: '#fff',
    marginTop: 4,
  },
  cardActions: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 6,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: COLORS.mainTabExamRed,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.mainTabExamRed,
  },
});
