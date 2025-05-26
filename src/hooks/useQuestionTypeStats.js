import {useMemo} from 'react';
import {useQuery} from '@realm/react';

/**
 * Hook tính thống kê câu hỏi theo từng loại câu hỏi (QuestionType)
 * @returns [{ id, name, type, total, learned, correct, incorrect }]
 */
export const useQuestionTypeStats = () => {
  const questionTypes = useQuery('QuestionType');
  const questions = useQuery('Question');
  const userStates = useQuery('UserQuestionState');

  const stats = useMemo(() => {
    return questionTypes.map(qt => {
      const questionsOfType = questions.filtered('questionType == $0', qt.type);
      const questionIds = questionsOfType.map(q => q._id);

      const userStatesOfType = userStates.filtered(
        'questionId IN $0',
        questionIds,
      );

      const total = qt.total;
      const learned = userStatesOfType.filtered('isLearned == true').length;
      const incorrect = userStatesOfType.filtered('isWrong == true').length;
      const correct = userStatesOfType.filtered(
        'isLearned == true AND isWrong == false',
      ).length;

      return {
        id: qt._id.toHexString(),
        name: qt.name,
        type: qt.type,
        total,
        learned,
        correct,
        incorrect,
      };
    });
  }, [questionTypes, questions, userStates]);

  return stats;
};
