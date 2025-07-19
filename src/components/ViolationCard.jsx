import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

const ViolationCard = ({
  violation,
  showTitle = true,
  iconComponent: IconComponent,
}) => {
  if (!violation.cases || violation.cases.length === 0) {
    return null;
  }

  const formatFineText = fine => {
    if (!fine) return 'Không xác định';

    // Check if both min and max are 0
    if (fine.min === 0 && fine.max === 0) {
      return null; // Will be handled separately to show additional info
    }

    if (fine.min === fine.max) {
      return `${fine.min.toLocaleString()}đ`;
    }
    return `${fine.min.toLocaleString()}đ - ${fine.max.toLocaleString()}đ`;
  };

  const formatPointsText = points => {
    if (points > 0) {
      return `${points} điểm`;
    } else {
      return 'Không trừ điểm';
    }
  };

  // Nếu có nhiều cases (như trong ảnh với nhiều mức phạt)
  if (violation.cases.length > 1) {
    return (
      <View key={violation.violation} style={styles.violationCard}>
        {showTitle && (
          <View style={styles.titleContainer}>
            {IconComponent && (
              <View style={styles.iconWrapper}>
                <IconComponent />
              </View>
            )}
            <Text
              style={[styles.violationTitle, IconComponent && {marginLeft: 8}]}>
              {violation.violation}
            </Text>
          </View>
        )}

        {violation.cases.map((violationCase, index) => (
          <View key={index} style={styles.sectionContainer}>
            <View style={styles.sectionRow}>
              <View
                style={{
                  maxWidth: violationCase.penalties.points > 0 ? '70%' : '100%',
                }}>
                <Text style={[styles.sectionLabel, {lineHeight: 16}]}>
                  {violationCase.description}
                </Text>
              </View>
              {violationCase.penalties.points > 0 && (
                <View style={{maxWidth: '30%'}}>
                  <Text style={styles.pointsLabel}>Trừ điểm GPLX</Text>
                </View>
              )}
            </View>
            <View style={[styles.penaltyRow]}>
              <View
                style={{
                  maxWidth: violationCase.penalties.points > 0 ? '70%' : '100%',
                }}>
                <Text style={styles.violationFine}>
                  {violationCase.penalties.fine.min === 0 &&
                  violationCase.penalties.fine.max === 0
                    ? violationCase.penalties.additional ||
                      'Không có mức phạt tiền'
                    : formatFineText(violationCase.penalties.fine)}
                </Text>
              </View>

              {violationCase.penalties.points > 0 && (
                <View style={{maxWidth: '30%'}}>
                  <Text style={styles.pointsValue}>
                    {formatPointsText(violationCase.penalties.points)}
                  </Text>
                </View>
              )}
            </View>

            {violationCase.penalties.additional &&
              !(
                violationCase.penalties.fine.min === 0 &&
                violationCase.penalties.fine.max === 0
              ) && (
                <View style={styles.additionalRow}>
                  <Text style={styles.additionalLabel}>Hình phạt bổ sung:</Text>
                  <Text style={styles.additionalText}>
                    {violationCase.penalties.additional}
                  </Text>
                </View>
              )}

            {index < violation.cases.length - 1 && (
              <View style={styles.separator} />
            )}
          </View>
        ))}
      </View>
    );
  }

  // Violation thường (một mức phạt) - không cần marginBottom vì chỉ có 1 phần tử
  const singleCase = violation.cases[0];
  return (
    <View key={violation.violation} style={styles.violationCard}>
      {showTitle && (
        <View style={styles.titleContainer}>
          {IconComponent && (
            <View style={styles.iconWrapper}>
              <IconComponent />
            </View>
          )}
          <Text
            style={[styles.violationTitle, IconComponent && {marginLeft: 8}]}>
            {violation.violation}
          </Text>
        </View>
      )}

      <View style={[styles.sectionRow]}>
        <View
          style={{maxWidth: singleCase.penalties.points > 0 ? '70%' : '100%'}}>
          <Text style={[styles.sectionLabel]}>{singleCase.description}</Text>
        </View>
        {singleCase.penalties.points > 0 && (
          <View style={{maxWidth: '30%'}}>
            <Text style={styles.pointsLabel}>Trừ điểm GPLX</Text>
          </View>
        )}
      </View>
      <View style={styles.penaltyRow}>
        <View
          style={{maxWidth: singleCase.penalties.points > 0 ? '70%' : '100%'}}>
          <Text style={styles.violationFine}>
            {singleCase.penalties.fine.min === 0 &&
            singleCase.penalties.fine.max === 0
              ? singleCase.penalties.additional || 'Không có mức phạt tiền'
              : formatFineText(singleCase.penalties.fine)}
          </Text>
        </View>

        {singleCase.penalties.points > 0 && (
          <View style={{maxWidth: '30%'}}>
            <Text style={styles.pointsValue}>
              {formatPointsText(singleCase.penalties.points)}
            </Text>
          </View>
        )}
      </View>

      {singleCase.penalties.additional &&
        !(
          singleCase.penalties.fine.min === 0 &&
          singleCase.penalties.fine.max === 0
        ) && (
          <View style={styles.additionalRow}>
            <Text style={styles.additionalLabel}>Hình phạt bổ sung:</Text>
            <Text style={styles.additionalText}>
              {singleCase.penalties.additional}
            </Text>
          </View>
        )}
    </View>
  );
};

const styles = StyleSheet.create({
  violationCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
    borderColor:'rgba(217, 74, 89, 0.5)',
    borderWidth: 1,
  },
  violationTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    lineHeight: 20,
    flex: 1,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  sectionContainer: {
    // marginBottom: 8,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  pointsLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
    fontWeight: '600',
  },
  penaltyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  violationFine: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D94A59',
    flex: 1,
    marginRight: 16,
    flexWrap: 'wrap',
  },
  pointsValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D94A59',
    textAlign: 'right',
  },
  additionalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  additionalLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
    marginBottom: 4,
  },
  additionalText: {
    fontSize: 13,
    color: '#D94A59',
    fontStyle: 'italic',
    lineHeight: 18,
  },
  separator: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 12,
  },
});

export default ViolationCard;
