import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
  FlatList,
} from 'react-native';
import Modal from 'react-native-modal';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {COLORS} from '@utils/constants';
import {getProvinces, getDistricts} from '@data/vietnamLocations';
import {removeVietnameseAccents} from '@utils/stringUtils';

const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

const LocationPickerModal = ({
  visible,
  onClose,
  onConfirm,
  initialProvince = '',
  initialDistrict = '',
}) => {
  const [tempProvince, setTempProvince] = useState(initialProvince);
  const [tempDistrict, setTempDistrict] = useState(initialDistrict);
  const [showList, setShowList] = useState(null); // 'province' | 'district' | null
  const [searchText, setSearchText] = useState('');

  const provinces = getProvinces();
  const districts = tempProvince ? getDistricts(tempProvince) : [];

  const filteredProvinces = provinces.filter(province => {
    const normalizedProvince = removeVietnameseAccents(province);
    const normalizedSearch = removeVietnameseAccents(searchText);
    return normalizedProvince.includes(normalizedSearch);
  });

  const filteredDistricts = districts.filter(district => {
    const normalizedDistrict = removeVietnameseAccents(district);
    const normalizedSearch = removeVietnameseAccents(searchText);
    return normalizedDistrict.includes(normalizedSearch);
  });

  const handleProvinceSelect = province => {
    setTempProvince(province);
    setTempDistrict(''); // Reset district when province changes
    setShowList(null);
    setSearchText('');
  };

  const handleDistrictSelect = district => {
    setTempDistrict(district);
    setShowList(null);
    setSearchText('');
  };

  const handleConfirm = () => {
    if (!tempProvince) {
      Alert.alert('Lỗi', 'Vui lòng chọn tỉnh thành');
      return;
    }
    if (!tempDistrict) {
      Alert.alert('Lỗi', 'Vui lòng chọn quận/huyện');
      return;
    }
    onConfirm(tempProvince, tempDistrict);
    handleCancel();
  };

  const handleCancel = () => {
    setTempProvince(initialProvince);
    setTempDistrict(initialDistrict);
    setShowList(null);
    setSearchText('');
    onClose();
  };

  const handleOpenProvinceList = () => {
    setSearchText('');
    setShowList('province');
  };

  const handleOpenDistrictList = () => {
    if (!tempProvince) {
      Alert.alert('Lỗi', 'Vui lòng chọn tỉnh thành trước');
      return;
    }
    setSearchText('');
    setShowList('district');
  };

  const handleBackToMain = () => {
    setShowList(null);
    setSearchText('');
  };

  const renderProvinceItem = ({item}) => (
    <TouchableOpacity
      style={styles.listItem}
      onPress={() => handleProvinceSelect(item)}>
      <Text style={styles.listItemText}>{item}</Text>
      {tempProvince === item && (
        <MaterialIcons name="check" size={24} color={COLORS.mainTabExamRed} />
      )}
    </TouchableOpacity>
  );

  const renderDistrictItem = ({item}) => (
    <TouchableOpacity
      style={styles.listItem}
      onPress={() => handleDistrictSelect(item)}>
      <Text style={styles.listItemText}>{item}</Text>
      {tempDistrict === item && (
        <MaterialIcons name="check" size={24} color={COLORS.mainTabExamRed} />
      )}
    </TouchableOpacity>
  );

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={handleCancel}
      onBackButtonPress={showList ? handleBackToMain : handleCancel}
      animationIn="zoomIn"
      animationOut="zoomOut"
      backdropOpacity={0.5}
      useNativeDriver={true}
      hideModalContentWhileAnimating={true}
      style={styles.modal}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          {showList && (
            <TouchableOpacity
              onPress={handleBackToMain}
              style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
          )}
          <Text style={styles.title}>
            {showList === 'province'
              ? 'Chọn tỉnh thành'
              : showList === 'district'
              ? 'Chọn quận/huyện'
              : 'Chọn khu vực dạy'}
          </Text>
          <TouchableOpacity onPress={handleCancel} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
        </View>

        {/* Search Input (when showing list) */}
        {showList && (
          <View style={styles.searchContainer}>
            <Ionicons
              name="search"
              size={20}
              color="#999"
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder={`Tìm kiếm ${
                showList === 'province' ? 'tỉnh thành' : 'quận/huyện'
              }...`}
              placeholderTextColor="#999"
              value={searchText}
              onChangeText={setSearchText}
              autoFocus={true}
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={() => setSearchText('')}>
                <Ionicons name="close-circle" size={20} color="#999" />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Content */}
        {!showList ? (
          <>
            <View style={styles.content}>
              {/* Province Picker Button */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Tỉnh thành *</Text>
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={styles.pickerButton}
                  onPress={handleOpenProvinceList}>
                  <Text
                    style={[
                      styles.pickerButtonText,
                      !tempProvince && styles.placeholderText,
                    ]}>
                    {tempProvince || 'Chọn tỉnh thành'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color="#666" />
                </TouchableOpacity>
              </View>

              {/* District Picker Button */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Quận/Huyện *</Text>
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[
                    styles.pickerButton,
                    !tempProvince && styles.buttonDisabled,
                  ]}
                  onPress={handleOpenDistrictList}
                  disabled={!tempProvince}>
                  <Text
                    style={[
                      styles.pickerButtonText,
                      !tempDistrict && styles.placeholderText,
                    ]}>
                    {tempDistrict || 'Chọn quận/huyện'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color="#666" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCancel}>
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleConfirm}>
                <Text style={styles.confirmButtonText}>Hoàn tất</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <FlatList
            data={showList === 'province' ? filteredProvinces : filteredDistricts}
            renderItem={
              showList === 'province' ? renderProvinceItem : renderDistrictItem
            }
            keyExtractor={item => item}
            style={styles.list}
            showsVerticalScrollIndicator={true}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  Không tìm thấy {showList === 'province' ? 'tỉnh thành' : 'quận/huyện'} phù hợp
                </Text>
              </View>
            }
          />
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    margin: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    width: SCREEN_WIDTH * 0.85,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    padding: 4,
    marginRight: 8,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  closeButton: {
    padding: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 12,
    margin: 16,
    marginBottom: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 16,
    color: '#333',
  },
  list: {
    maxHeight: SCREEN_HEIGHT * 0.5,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  listItemText: {
    fontSize: 16,
    color: '#333',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
  content: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#333',
  },
  placeholderText: {
    color: '#999',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  actions: {
    flexDirection: 'row',
    padding: 20,
    paddingTop: 0,
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: COLORS.mainTabExamRed,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
});

export default LocationPickerModal;
