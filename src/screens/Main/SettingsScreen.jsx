import {COLORS} from '@utils/constants';
import React, {useState} from 'react';
import {
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

import {licenseMapName} from '@data/Onboading';

import DeleteAllDataModal from '@components/DeleteAllDataModal';
import {useLicense} from '@hooks/useLicense';
import {deleteAllData} from '@myservice/examService';
import {useNavigation} from '@react-navigation/native';
import {useRealm} from '@realm/react';
import ToastService from '@utils/toast';
import {useTypeHe} from '@hooks/useTypeHe';

export default function SettingsScreen() {
  const realm = useRealm();
  const navigation = useNavigation();
  const licenseValue = useLicense();
  const heValue = useTypeHe();

  const [showDeleteAllData, setShowDeleteAllData] = useState(false);

  const handleDeleteAllData = async () => {
    try {
      await deleteAllData(realm);
      setShowDeleteAllData(false);
      ToastService.showSuccess('Xóa dữ liệu thành công!');
    } catch (error) {
      console.error(error);
      setShowDeleteAllData(false);
      ToastService.showError('Xóa dữ liệu thất bại!');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <DeleteAllDataModal
        visible={showDeleteAllData}
        onCancel={() => setShowDeleteAllData(false)}
        onSubmit={handleDeleteAllData}
      />
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.lightGray} />
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <Image
              source={{uri: 'https://i.postimg.cc/kgwgDtws/Thay-Cuong.png'}}
              style={styles.avatar}
            />
            <View style={{marginLeft: 12}}>
              <Text style={styles.name}>Mạnh Cường</Text>
              <Text style={styles.email}>manhcuongdaylaixe@gmail.com</Text>
            </View>
          </View>
        </View>

        {/* Content Section */}
        <View style={styles.section}>
          <SettingItem
            label="Đổi hệ"
            icon="sync-outline"
            value={heValue === 1 ? 'Dân Sự' : 'Nội Bộ'}
            handlePress={() => {
              navigation.navigate('ChangeHE', {
                heValue: heValue,
                isSetting: true,
              });
            }}
          />
          <SettingItem
            label="Đổi hạng GPLX"
            icon="sync-outline"
            value={licenseMapName[licenseValue]}
            handlePress={() => {
              navigation.navigate('ChangeLicense', {
                licenseValue: licenseValue,
                save: true,
              });
            }}
          />
          <SettingItem
            label="Xóa dữ liệu"
            icon="trash-outline"
            handlePress={() => setShowDeleteAllData(true)}
          />
          <SettingItem
            label="Chia sẻ link tải ứng dụng"
            icon="share-social-outline"
          />
          <SettingItem
            label="Cộng đồng học lái xe trên facebook"
            icon="people-outline"
          />
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          {/* <SettingItemSwitch
            label="Test"
            icon="play-circle-outline"
            value={backgroundPlay}
            onValueChange={setBackgroundPlay}
          /> */}

          {/* <SettingItem label="Đăng xuất" icon="log-out-outline" /> */}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingItem({label, icon, value, handlePress}) {
  return (
    <TouchableOpacity style={styles.item} onPress={handlePress}>
      <View style={styles.left}>
        <Icon name={icon} size={22} color="#666" style={{marginRight: 12}} />
        <Text style={styles.label}>{label}</Text>
      </View>
      <View style={styles.right}>
        {value && <Text style={styles.value}>{value}</Text>}
        <Icon name="chevron-forward" size={18} color="#999" />
      </View>
    </TouchableOpacity>
  );
}

function SettingItemSwitch({label, icon, value, onValueChange}) {
  return (
    <View style={styles.item}>
      <View style={styles.left}>
        <Icon name={icon} size={22} color="#666" style={{marginRight: 12}} />
        <Text style={styles.label}>{label}</Text>
      </View>
      <Switch value={value} onValueChange={onValueChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    // flexDirection: 'row',
    paddingVertical: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarContainer: {
    // flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  name: {
    fontWeight: '600',
    fontSize: 16,
    textAlign: 'center',
  },
  email: {
    color: '#777',
    fontSize: 13,
    textAlign: 'center',
  },
  logout: {
    color: '#007AFF',
    fontWeight: '500',
  },
  editButton: {
    alignSelf: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 20,
  },
  editText: {
    color: 'white',
    fontWeight: '500',
  },
  section: {
    backgroundColor: 'white',
    marginBottom: 20,
    paddingVertical: 5,
  },
  item: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    color: '#333',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  value: {
    marginRight: 6,
    fontSize: 14,
    color: '#555',
  },
});
