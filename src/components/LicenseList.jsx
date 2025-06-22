import {licenseData} from '@data/Onboading';
import {useRoute} from '@react-navigation/native';
import { COLORS } from '@utils/constants';
import React, {useState} from 'react';
import {
  Pressable,
  SafeAreaView,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const sections = [
  {
    title: 'Mô tô',
    data: licenseData.moto,
  },
  {
    title: 'Ô tô con và Ô tô tải',
    data: licenseData.car_truck,
  },
  {
    title: 'Ô tô khách',
    data: licenseData.passenger_bus,
  },
  {
    title: 'Ô tô kéo rơ moóc có KLTB trên 750kg',
    data: licenseData.trailer,
  },
];

const LicenseList = ({onSelectItem}) => {
  const route = useRoute();
  const params = route.params;
  const [selectedLicense, setSelectedLicense] = useState(params?.licenseValue || null);
  const handlePressItem = item => {
    setSelectedLicense(item);
    if (onSelectItem) {
      onSelectItem(item);
    }
  };

  const renderItem = ({item,index, section}) => {
    const isSelected = item.value === selectedLicense;
    const isLastItem = index === section.data.length - 1;

    return (
      <Pressable
        style={({pressed}) => [
          styles.item,
          {backgroundColor: pressed ? '#e0e0e0' : '#ffffff'},
          !isLastItem && {borderBottomWidth: 1, borderBottomColor: COLORS.mainTabExamGrayBorderColor}
        ]}
        onPress={() => handlePressItem(item.value)}>
        <View style={styles.itemContent}>
          <View style={styles.textContainer}>
            <Text style={styles.itemLabel}>{item.label}</Text>
            <Text style={styles.itemDescription}>{item.description}</Text>
          </View>

          {isSelected && (
            <Ionicons
              name="checkmark"
              size={24}
              color="green"
              style={styles.checkmarkIcon}
            />
          )}
        </View>
      </Pressable>
    );
  };

  const renderSectionHeader = ({section: {title}}) => (
    <View style={styles.header}>
      <Text style={styles.headerText}>{title}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={(item, index) => item.id.toString()} // Use item.id as key
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    backgroundColor: '#e0e0e0',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#cccccc',
    // marginTop: 10, // Space above each section header
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  item: {
    paddingVertical: 15, // Vertical padding inside the pressable
    paddingHorizontal: 15, // Horizontal padding inside the pressable
  },
  itemContent: {
    flexDirection: 'row', // Arrange children horizontally
    alignItems: 'center', // Vertically center items
    justifyContent: 'space-between', // Push text to left, icon to right
  },
  textContainer: {
    flex: 1, // Allow text to take up available space, pushing icon to the right
    marginRight: 10, // Add some space between text and icon
  },
  itemLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#000',
  },
  itemDescription: {
    fontSize: 14,
    color: '#555',
    textAlign: 'justify',
  },
  checkmarkIcon: {},
});
export default LicenseList;
