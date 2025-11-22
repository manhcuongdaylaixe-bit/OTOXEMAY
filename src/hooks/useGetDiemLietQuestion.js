import {useQuery} from '@realm/react';
import {useMemo} from 'react';
import {useLicense} from './useLicense';
import {Question, QuestionType, UserQuestionState} from '@myrealm/schema';
import {useTypeHe} from './useTypeHe';

const indexA1_A = [
  19, 20, 21, 22, 24, 26, 27, 28, 30, 47, 48, 52, 53, 63, 64, 65, 68, 70, 71,
  72,
];

const indexB1 = [
  19, 20, 21, 22, 24, 26, 27, 28, 30, 47, 48, 52, 53, 63, 64, 65, 68, 70, 71,
  72, 73, 74, 87, 89, 90, 91, 92, 215, 254, 255,
];

/**
 * Hook tính thống kê câu hỏi theo từng loại câu hỏi (QuestionType)
 * @returns [{ id, name, type, total, learned, correct, incorrect }]
 */
export const useGetDiemLietQuestion = () => {
  const licenseValue = useLicense();
  const heValue = useTypeHe();

  const questions = useQuery(Question);
  const userStates = useQuery(UserQuestionState);

  const stats = useMemo(() => {
    if (heValue === 2) return {};
    
    // Determine which index array to use based on license
    let indexArray;
    if (licenseValue === 'a1' || licenseValue === 'a') {
      indexArray = indexA1_A;
    } else if (licenseValue === 'b1') {
      indexArray = indexB1;
    } else {
      // For other licenses, use all important questions
      indexArray = null;
    }

    // Build filter query based on whether we have specific indexes
    let questionDiemLiet;
    if (indexArray) {
      // Query by questionIndex if available - using proper Realm syntax
      const indexString = `{${indexArray.join(',')}}`;
      questionDiemLiet = questions.filtered(
        '$0 IN typeLicense AND typeHe == $1 AND isImportant == true AND questionIndex IN $2',
        licenseValue,
        heValue,
        indexString,
      );
    } else {
      // Query without index restriction for other licenses
      questionDiemLiet = questions.filtered(
        '$0 IN typeLicense AND typeHe == $1 AND isImportant == true',
        licenseValue,
        heValue,
      );
    }

    const questionIds = questionDiemLiet.map(q => q._id);

    const userStatesOfType = userStates.filtered(
      'questionId IN $0 AND licenseCode == $1',
      questionIds,
      licenseValue,
    );

    const total = questionDiemLiet.length;
    const learned = userStatesOfType.filtered('isLearned == true').length;
    const incorrect = userStatesOfType.filtered('isWrong == true').length;
    const correct = userStatesOfType.filtered(
      'isLearned == true AND isWrong == false',
    ).length;

    return {
      id: 'id_diem_liet',
      name: 'Câu điểm liệt',
      total,
      learned,
      correct,
      incorrect,
      // Cần thêm thuộc tính type ở bên gọi cho việc hiển thị đúng icon
    };
  }, [questions, userStates, licenseValue, heValue]);

  return stats;
};
