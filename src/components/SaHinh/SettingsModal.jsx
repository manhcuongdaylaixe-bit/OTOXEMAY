import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  PanResponder,
  Animated,
} from 'react-native';
import {COLORS} from '@utils/constants';
import {getExamsByLicense, MODE_CONFIG, DANGER_SITUATION} from '@data/saHinhConfig';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

// ID đặc biệt cho bài Khẩn cấp
const DANGER_EXAM_ID = 'danger';
// ID bài mặc định đặt sau (ngã tư lần 3)
const DEFAULT_DANGER_AFTER_EXAM_ID = 9;

const LICENSES = [
  ['B', 'C1'],
  ['C', 'D1'],
];
const MODES = [
  {id: 'practice', name: 'Tập', description: `Điểm truất quyền: ${MODE_CONFIG.practice.disqualifyScore}`},
  {id: 'exam', name: 'Thi', description: `Điểm truất quyền: ${MODE_CONFIG.exam.disqualifyScore}`},
];

const SettingsModal = ({
  visible,
  onClose,
  onSave,
  initialLicense = 'B',
  initialMode = 'exam',
  initialExamOrder = null,
}) => {
  const [selectedLicense, setSelectedLicense] = useState(initialLicense.toUpperCase());
  const [selectedMode, setSelectedMode] = useState(initialMode);
  const [examOrder, setExamOrder] = useState([]);
  const [draggingIndex, setDraggingIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const getDefaultExamOrder = (license) => {
    const exams = getExamsByLicense(license);
    const examList = exams.map((exam, idx) => ({
      id: exam.id,
      shortName: exam.shortName,
      name: exam.name.replace(/^Bài \d+: /, ''),
      originalIndex: idx,
      isDanger: false,
    }));
    
    // Tìm vị trí bài ngã tư lần 3 (id: 9) và chèn bài Nguy hiểm sau đó
    const dangerAfterIndex = examList.findIndex(e => e.id === DEFAULT_DANGER_AFTER_EXAM_ID);
    const dangerExam = {
      id: DANGER_EXAM_ID,
      shortName: 'D',
      name: 'Tình huống nguy hiểm',
      isDanger: true,
    };
    
    if (dangerAfterIndex !== -1) {
      examList.splice(dangerAfterIndex + 1, 0, dangerExam);
    } else {
      // Nếu không tìm thấy, thêm vào cuối trước bài Kết thúc
      const lastIndex = examList.length - 1;
      examList.splice(lastIndex, 0, dangerExam);
    }
    
    return examList;
  };

  useEffect(() => {
    if (visible) {
      setSelectedLicense(initialLicense.toUpperCase());
      setSelectedMode(initialMode);
      
      if (initialExamOrder && initialExamOrder.length > 0) {
        setExamOrder(initialExamOrder);
      } else {
        setExamOrder(getDefaultExamOrder(initialLicense));
      }
    }
  }, [visible, initialLicense, initialMode, initialExamOrder]);

  // Update exam order when license changes
  const handleLicenseChange = (license) => {
    setSelectedLicense(license);
    setExamOrder(getDefaultExamOrder(license));
  };

  const handleDragStart = (index) => {
    setDraggingIndex(index);
  };

  const handleDragOver = (index) => {
    if (draggingIndex !== null && draggingIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragEnd = () => {
    if (draggingIndex !== null && dragOverIndex !== null && draggingIndex !== dragOverIndex) {
      const newOrder = [...examOrder];
      const [draggedItem] = newOrder.splice(draggingIndex, 1);
      newOrder.splice(dragOverIndex, 0, draggedItem);
      setExamOrder(newOrder);
    }
    setDraggingIndex(null);
    setDragOverIndex(null);
  };

  const moveItem = (fromIndex, direction) => {
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= examOrder.length) return;
    
    const newOrder = [...examOrder];
    const temp = newOrder[fromIndex];
    newOrder[fromIndex] = newOrder[toIndex];
    newOrder[toIndex] = temp;
    setExamOrder(newOrder);
  };

  const handleResetDefault = () => {
    setExamOrder(getDefaultExamOrder(selectedLicense));
  };

  const handleSave = () => {
    onSave({
      license: selectedLicense,
      mode: selectedMode,
      examOrder: examOrder,
    });
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Hạng & Chế độ</Text>
              
              <View style={styles.licenseAndModeContainer}>
                <View style={styles.licenseSection}>
                  <Text style={styles.label}>Chọn hạng</Text>
                  <View style={styles.licenseContainer}>
                    {LICENSES.map((row, rowIndex) => (
                      <View key={rowIndex} style={styles.licenseRow}>
                        {row.map((license) => (
                          <TouchableOpacity
                            key={license}
                            style={[
                              styles.optionButton,
                              selectedLicense === license && styles.optionButtonActive,
                            ]}
                            onPress={() => handleLicenseChange(license)}
                          >
                            <Text
                              style={[
                                styles.optionButtonText,
                                selectedLicense === license && styles.optionButtonTextActive,
                              ]}
                            >
                              {license}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    ))}
                  </View>
                </View>

                <View style={styles.modeSection}>
                  <Text style={styles.label}>Chọn chế độ</Text>
                  <View style={styles.modeRow}>
                    {MODES.map((mode) => (
                      <TouchableOpacity
                        key={mode.id}
                        style={[
                          styles.modeButton,
                          selectedMode === mode.id && styles.optionButtonActive,
                        ]}
                        onPress={() => setSelectedMode(mode.id)}
                      >
                        <Text
                          style={[
                            styles.optionButtonText,
                            selectedMode === mode.id && styles.optionButtonTextActive,
                          ]}
                        >
                          {mode.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <Text style={styles.modeDescription}>
                    {selectedMode === 'practice' 
                      ? `Chế độ Tập: điểm truất quyền bằng ${MODE_CONFIG.practice.disqualifyScore}`
                      : `Chế độ Thi: điểm truất quyền dưới ${MODE_CONFIG.exam.disqualifyScore}`
                    }
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Sắp xếp thứ tự bài thi</Text>
                <TouchableOpacity 
                  style={styles.resetButton}
                  onPress={handleResetDefault}
                >
                  <Text style={styles.resetButtonText}>Reset mặc định</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.swapDescription}>
                Nhấn nút mũi tên để di chuyển bài thi lên/xuống.
              </Text>

              <View style={styles.examList}>
                {examOrder.map((exam, idx) => {
                  // Đếm số bài không phải khẩn cấp trước vị trí hiện tại
                  const examNumber = exam.isDanger 
                    ? null 
                    : examOrder.slice(0, idx + 1).filter(e => !e.isDanger).length;
                  
                  return (
                  <View 
                    key={`${exam.id}-${idx}`} 
                    style={[
                      styles.examItem,
                      exam.isDanger && styles.examItemDanger,
                      dragOverIndex === idx && styles.examItemDragOver,
                    ]}
                  >
                    <View style={[styles.examIndexContainer, exam.isDanger && styles.examIndexContainerDanger]}>
                      <Text style={[styles.examIndex, exam.isDanger && styles.examIndexDanger]}>
                        {exam.isDanger ? '🚨' : examNumber}
                      </Text>
                    </View>
                    <View style={styles.examNameContainer}>
                      <Text style={[styles.examItemName, exam.isDanger && styles.examItemNameDanger]} numberOfLines={1}>
                        {exam.name}
                      </Text>
                    </View>
                    <View style={styles.examArrowsContainer}>
                      <TouchableOpacity 
                        style={[styles.arrowButton, idx === 0 && styles.arrowButtonDisabled]}
                        onPress={() => moveItem(idx, 'up')}
                        disabled={idx === 0}
                      >
                        <MaterialIcons 
                          name="keyboard-arrow-up" 
                          size={22} 
                          color={idx === 0 ? '#ccc' : '#666'} 
                        />
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={[styles.arrowButton, idx === examOrder.length - 1 && styles.arrowButtonDisabled]}
                        onPress={() => moveItem(idx, 'down')}
                        disabled={idx === examOrder.length - 1}
                      >
                        <MaterialIcons 
                          name="keyboard-arrow-down" 
                          size={22} 
                          color={idx === examOrder.length - 1 ? '#ccc' : '#666'} 
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}
            >
              <Text style={styles.cancelButtonText}>Huỷ</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>Lưu và áp dụng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  section: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
  },
  licenseAndModeContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  licenseSection: {
    flex: 0,
  },
  modeSection: {
    flex: 1,
  },
  licenseContainer: {
    gap: 8,
  },
  licenseRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  optionButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    minWidth: 50,
    alignItems: 'center',
  },
  modeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  optionButtonActive: {
    backgroundColor: COLORS.mainTabExamRed,
    borderColor: COLORS.mainTabExamRed,
  },
  optionButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  optionButtonTextActive: {
    color: '#fff',
  },
  modeDescription: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  resetButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  resetButtonText: {
    fontSize: 12,
    color: '#666',
  },
  swapDescription: {
    fontSize: 12,
    color: '#888',
    marginBottom: 12,
  },
  examList: {
    gap: 8,
  },
  examItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  examIndexContainer: {
    width: 50,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: '#e5e7eb',
  },
  examIndex: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  examNameContainer: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  examItemName: {
    fontSize: 14,
    color: '#333',
  },
  examItemDragOver: {
    borderColor: COLORS.mainTabExamRed,
    borderWidth: 2,
  },
  examArrowsContainer: {
    flexDirection: 'row',
    paddingRight: 8,
    gap: 4,
  },
  arrowButton: {
    padding: 4,
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
  },
  arrowButtonDisabled: {
    backgroundColor: '#f8f8f8',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#e5e7eb',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  saveButton: {
    flex: 1,
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  examItemDanger: {
    backgroundColor: '#fef3c7',
    borderColor: '#f59e0b',
  },
  examIndexContainerDanger: {
    backgroundColor: '#f59e0b',
    borderRightColor: '#f59e0b',
  },
  examIndexDanger: {
    color: '#fff',
    fontSize: 14,
  },
  examItemNameDanger: {
    color: '#b45309',
    fontWeight: '600',
  },
});

export default SettingsModal;
