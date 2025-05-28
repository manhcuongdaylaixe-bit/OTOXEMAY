import {useMemo} from 'react';
import {useQuery} from '@realm/react';
import {Question} from 'src/realm/schema';
import {useQuestionQuery} from './useQuestionQuery';

/**
 * Hook tính thống kê câu hỏi theo từng loại câu hỏi (QuestionType)
 * @returns [{ id, name, type, total, learned, correct, incorrect }]
 */
export const useQuestionTypeStats = () => {
  const questionTypes = useQuery('QuestionType');
  const questions = useQuestionQuery();
  const userStates = useQuery('UserQuestionState');

  const stats = useMemo(() => {
    return questionTypes.map(qt => {
      const questionsOfType = questions.filtered('questionType == $0', qt.type);
      const questionIds = questionsOfType.map(q => q._id);

      const userStatesOfType = userStates.filtered(
        'questionId IN $0',
        questionIds,
      );

      const total = userStatesOfType.length;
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
