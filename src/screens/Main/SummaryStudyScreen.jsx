import {COLORS} from '@utils/constants';
import React, {useState} from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import CircleCheckIcon from '@assets/iconApp/circle-check.svg';
import WarningIcon from '@assets/iconApp/warning.svg';
import {SummaryData} from '@data/SummaryData';
import {
  setLearnedSummaryItem,
  isItemLearned,
} from '@storage/index';

const SummaryStudyScreen = () => {
  const [expandedSections, setExpandedSections] = useState({});

  const toggleSection = sectionId => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
    
    // Nếu đang expand thẻ (từ false -> true) thì đánh dấu đã học
    if (!expandedSections[sectionId]) {
      if (!isItemLearned(sectionId)) {
        setLearnedSummaryItem(sectionId);
      }
    }
  };

  const toggleLearnedItem = itemId => {
    if (!isItemLearned(itemId)) {
      setLearnedSummaryItem(itemId);
    }
  };

  const renderTableContent = table => {
    return (
      <View style={styles.tableContainer}>
        <View style={styles.tableHeader}>
          {table.headers.map((header, index) => (
            <Text
              key={index}
              style={[styles.tableHeaderText, {flex: index === 2 ? 2 : 1}]}>
              {header}
            </Text>
          ))}
        </View>
        {table.rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.tableRow}>
            {row.map((cell, cellIndex) => (
              <Text
                key={cellIndex}
                style={[styles.tableCellText, {flex: cellIndex === 2 ? 2 : 1}]}>
                {cell}
              </Text>
            ))}
          </View>
        ))}
      </View>
    );
  };

  const renderBulletContent = bullets => {
    return (
      <View style={styles.bulletContainer}>
        {bullets.map((bullet, index) => (
          <View key={index} style={styles.bulletItem}>
            <Text style={styles.bulletPoint}>•</Text>
            <Text style={styles.bulletText}>{bullet}</Text>
          </View>
        ))}
      </View>
    );
  };

  const renderImageContent = img => {
    return (
      <View style={{width: '100%'}}>
        <Image source={img} style={{width: '100%'}} resizeMode="stretch" />
      </View>
    );
  };

  const renderSubItems = subItems => {
    return subItems.map(sub => (
      <View key={sub.id} style={styles.subItemContainer}>
        <Text style={styles.subItemTitle}>{sub.title}</Text>
        {sub.content?.bullets && renderBulletContent(sub.content.bullets)}
        {sub.content?.table && renderTableContent(sub.content.table)}
      </View>
    ));
  };

  const renderMenuItem = item => {
    const isExpanded = expandedSections[item.id];
    const itemLearned = isItemLearned(item.id);

    return (
      <View key={item.id} style={styles.menuItemContainer}>
        <Pressable
          style={[styles.menuItem]}
          onPress={() => toggleSection(item.id)}
          onLongPress={() => toggleLearnedItem(item.id)}>
          <View style={styles.menuItemLeft}>
            <View style={styles.iconContainer}>
              {itemLearned ? <CircleCheckIcon /> : <WarningIcon />}
            </View>
            <Text style={[styles.menuItemText]}>{item.title}</Text>
          </View>
          <View style={styles.chevronContainer}>
            {isExpanded ? (
              <Ionicons
                name="chevron-up-outline"
                size={25}
                color="rgba(175, 175, 175, 1)"
              />
            ) : (
              <Ionicons
                name="chevron-down-outline"
                size={25}
                color="rgba(175, 175, 175, 1)"
              />
            )}
          </View>
        </Pressable>

        {isExpanded && (
          <View
            style={[
              styles.expandedContent,
              item.content?.img && {paddingHorizontal: 0},
            ]}>
            {item.subItems ? renderSubItems(item.subItems) : null}
            {item.content?.bullets && renderBulletContent(item.content.bullets)}
            {item.content?.table && renderTableContent(item.content.table)}
            {item.content?.img && renderImageContent(item.content.img)}
          </View>
        )}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>{SummaryData.map(renderMenuItem)}</View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 15,
    marginBottom: 20,
  },
  menuItemContainer: {
    backgroundColor: '#fff',
    marginBottom: 12,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 10,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    marginRight: 12,
  },
  menuItemText: {
    fontSize: 18,
    color: '#0E2837',
    flex: 1,
    fontWeight: '500',
  },
  chevronContainer: {
    marginLeft: 8,
  },
  expandedContent: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  bulletContainer: {},
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  bulletPoint: {
    fontSize: 16,
    color: '#333',
    marginRight: 8,
    marginTop: 2,
  },
  bulletText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    flex: 1,
  },
  tableContainer: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 4,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f44336',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  tableHeaderText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    paddingHorizontal: 4,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  tableCellText: {
    fontSize: 12,
    color: '#333',
    paddingHorizontal: 4,
    textAlign: 'center',
  },
  subItemContainer: {
    // marginBottom: 12,
  },
  subItemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0E2837',
    marginBottom: 6,
  },
});

export default SummaryStudyScreen;
