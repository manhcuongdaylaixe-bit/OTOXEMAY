import {useQuery} from '@realm/react';
import {useMemo} from 'react';
import {useLicense} from './useLicense';
import {Question, QuestionType, UserQuestionState} from '@myrealm/schema';
import {useTypeHe} from './useTypeHe';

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
    const questionDiemLiet = questions.filtered(
      '$0 IN typeLicense AND typeHe == $1 AND isImportant == true',
      licenseValue,
      heValue,
    );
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
  }, [questions, userStates]);

  return stats;
};
